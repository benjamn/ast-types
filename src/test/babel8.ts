import assert from "assert";
import fs from "fs";
import path from "path";
import { parse } from "@babel/parser";
import { getFieldNames, namedTypes, visit, builders } from "../main";
import fork from "../fork";
import es2022Def from "../def/es2022";
import flowDef from "../def/flow";
import fixtures from "./babel8-fixtures";

function nodesIn(value: any, nodes: any[] = []): any[] {
  if (Array.isArray(value)) {
    value.forEach(child => nodesIn(child, nodes));
  } else if (value && typeof value === "object") {
    if (typeof value.type === "string") nodes.push(value);
    Object.keys(value).forEach(key => nodesIn(value[key], nodes));
  }
  return nodes;
}

// Babel 8 is published as ES modules only, and needs a version of
// Node.js that can require them. The snapshots above cover older versions.
const [major, minor] = process.versions.node.split(".").map(Number);
const supported = major > 22 || (major === 22 && minor >= 18);
const parse8: typeof parse | null = supported
  ? require("babel-parser-8").parse
  : null;

describe("Babel 8 node shapes", function () {
  fixtures.forEach(({ name, code, node }) => {
    it("validates " + name, function () {
      const type = (namedTypes as any)[node.type];
      assert.ok(type, node.type + " must be defined");
      type.assert(node, true);
    });

    it("visits every child once for " + name, function () {
      const expected = nodesIn(node);
      const seen: any[] = [];
      visit(node, {
        visitNode(path) {
          seen.push(path.node);
          this.traverse(path);
        }
      });
      assert.strictEqual(seen.length, expected.length);
      expected.forEach(child => {
        assert.strictEqual(seen.filter(actual => actual === child).length, 1);
      });
    });

    it("retains Babel 7 support for " + name, function () {
      const ast = parse(code, { sourceType: "module", plugins: ["typescript", "jsx"] });
      namedTypes.File.assert(ast, true);
      assert.doesNotThrow(() => visit(ast, {}));
    });
  });

  it("replaces children in the actual Babel 8 fields", function () {
    fixtures.forEach(({ node }) => {
      visit(node, {
        visitIdentifier(path) {
          if (path.node.type !== "Identifier") {
            this.traverse(path);
            return;
          }
          const replacement = { ...path.node, name: path.node.name + "Renamed" };
          path.replace(replacement);
          this.traverse(path);
        },
        visitStringLiteral(path) {
          path.replace(builders.stringLiteral("renamed-module"));
          return false;
        }
      });
      nodesIn(node).forEach(child => {
        if (child.type === "Identifier") {
          assert.ok(child.name.endsWith("Renamed"));
        } else if (child.type === "StringLiteral") {
          assert.strictEqual(child.value, "renamed-module");
        }
      });
      (namedTypes as any)[node.type].assert(node, true);
    });
  });

  it("requires parameters, an enum body, or an import source under either spelling", function () {
    const n: any = namedTypes;
    ["TSFunctionType", "TSConstructorType", "TSCallSignatureDeclaration",
     "TSConstructSignatureDeclaration", "TSMethodSignature"].forEach(type => {
      const base = { type, key: builders.identifier("method") };
      assert.strictEqual(n[type].check(base, true), false);
      assert.strictEqual(n[type].check({ ...base, params: null }, true), false);
      assert.strictEqual(n[type].check({ ...base, parameters: null }, true), false);
      assert.strictEqual(n[type].check({ ...base, params: [] }, true), true);
      assert.strictEqual(n[type].check({ ...base, parameters: [] }, true), true);
      assert.strictEqual(n[type].check({ ...base, params: [1] }, true), false);
      assert.strictEqual(n[type].check({ ...base, params: [], returnType: 1 }, true), false);
    });
    assert.strictEqual(n.TSEnumDeclaration.check({ type: "TSEnumDeclaration", id: builders.identifier("E") }, true), false);
    assert.strictEqual(n.TSImportType.check({ type: "TSImportType" }, true), false);
    assert.strictEqual(n.TSImportType.check({ type: "TSImportType", source: 1 }, true), false);
  });

  it("retains positional builders and supports Babel 8 fields through from", function () {
    const parameter = builders.identifier("x");
    const returnAnnotation = builders.tsTypeAnnotation(builders.tsStringKeyword());
    const oldFunction = builders.tsFunctionType([parameter]);
    assert.deepStrictEqual(oldFunction.parameters, [parameter]);
    assert.strictEqual(oldFunction.typeAnnotation, null);
    const oldFunctionWithReturn = builders.tsFunctionType([parameter], returnAnnotation);
    assert.deepStrictEqual(oldFunctionWithReturn.parameters, [parameter]);
    assert.strictEqual(oldFunctionWithReturn.typeAnnotation, returnAnnotation);
    namedTypes.TSFunctionType.assert(oldFunctionWithReturn, true);
    const oldCtorWithReturn = builders.tsConstructorType([parameter], returnAnnotation);
    assert.deepStrictEqual(oldCtorWithReturn.parameters, [parameter]);
    assert.strictEqual(oldCtorWithReturn.typeAnnotation, returnAnnotation);
    namedTypes.TSConstructorType.assert(oldCtorWithReturn, true);
    const newFunction = builders.tsFunctionType.from({ params: [parameter] });
    assert.deepStrictEqual(newFunction.params, [parameter]);
    const oldImport = builders.tsImportType(builders.stringLiteral("old"));
    assert.strictEqual(oldImport.argument!.value, "old");
    const newImport = builders.tsImportType.from({ source: builders.stringLiteral("new") });
    assert.strictEqual(newImport.source!.value, "new");
    const member = builders.tsEnumMember(builders.identifier("Member"));
    assert.deepStrictEqual(builders.tsEnumDeclaration(builders.identifier("E"), [member]).members, [member]);
    const modernEnum = builders.tsEnumDeclaration.from({
      id: builders.identifier("E"), body: builders.tsEnumBody([member])
    });
    assert.deepStrictEqual(modernEnum.body!.members, [member]);
    assert.throws(() => (builders.tsFunctionType as any)());
  });

  it("rejects undefined for a required argument of a positional builder", function () {
    const b: any = builders;
    const id = b.identifier("x");
    const builds: { [name: string]: (value: any) => any } = {
      tsFunctionType: value => b.tsFunctionType(value),
      tsConstructorType: value => b.tsConstructorType(value),
      tsMethodSignature: value => b.tsMethodSignature(id, value),
      tsCallSignatureDeclaration: value => b.tsCallSignatureDeclaration(value),
      tsConstructSignatureDeclaration: value => b.tsConstructSignatureDeclaration(value),
      tsEnumDeclaration: value => b.tsEnumDeclaration(id, value),
      tsImportType: value => b.tsImportType(value),
      tsMappedType: value => b.tsMappedType(value),
    };
    Object.keys(builds).forEach(name => {
      assert.throws(() => builds[name](void 0), /does not match field/, name);
    });

    assert.throws(() => b.tsFunctionType.from({ parameters: void 0 }), /does not match field/);
    assert.throws(() => b.tsMappedType.from({ key: id, constraint: void 0 }), /does not match field/);

    // Passing undefined is fine for the spelling that is not in use.
    const node = b.tsFunctionType.from({ params: [id], parameters: void 0 });
    namedTypes.TSFunctionType.assert(node, true);
    assert.deepStrictEqual(node.params, [id]);
    namedTypes.TSFunctionType.assert(b.tsFunctionType.from({ params: void 0, parameters: [id] }), true);
  });
  it("validates and traverses typescript-estree TSFunctionType and TSConstructorType returnType", function () {
    const tsEstree = require("@typescript-eslint/typescript-estree");
    const recast = require("recast");
    const ast = tsEstree.parse(
      "export const FooFoo = buildFoo('Foo') as unknown as (foo: any) => Foo | FooLegacy; type Ctor = new (foo: any) => Foo;"
    );
    namedTypes.Program.assert(ast, true);
    const returnTypes: string[] = [];
    visit(ast, {
      visitTSFunctionType(p) {
        assert.strictEqual(p.node.typeAnnotation, void 0);
        const rt = p.node.returnType;
        assert.ok(rt && rt.type === "TSTypeAnnotation");
        if (rt) returnTypes.push(rt.typeAnnotation.type);
        this.traverse(p);
      },
      visitTSConstructorType(p) {
        assert.strictEqual(p.node.typeAnnotation, void 0);
        const rt = p.node.returnType;
        assert.ok(rt && rt.type === "TSTypeAnnotation");
        if (rt) returnTypes.push(rt.typeAnnotation.type);
        this.traverse(p);
      },
    });
    assert.deepStrictEqual(returnTypes, ["TSUnionType", "TSTypeReference"]);

    const param = builders.identifier.from({
      name: "foo",
      typeAnnotation: builders.tsTypeAnnotation(builders.tsAnyKeyword()),
    });
    const unionReturn = builders.tsTypeAnnotation(
      builders.tsUnionType([
        builders.tsTypeReference(builders.identifier("Foo")),
        builders.tsTypeReference(builders.identifier("FooLegacy")),
      ])
    );
    assert.strictEqual(
      recast.print(builders.tsFunctionType([param], unionReturn)).code,
      "(foo: any) => Foo | FooLegacy"
    );
    assert.strictEqual(
      recast.print(
        builders.tsConstructorType(
          [param],
          builders.tsTypeAnnotation(builders.tsTypeReference(builders.identifier("Foo")))
        )
      ).code,
      "new (foo: any) => Foo"
    );
  });
});
describe("Babel 8 parity with Babel 7", function () {
  this.timeout(60000);

  const fixturesDir = path.resolve(
    __dirname, "..", "..", "src", "test", "data", "babel-parser", "test", "fixtures");

  // The estree and experimental fixtures are omitted because ast-types does
  // not define many of their node types for either version of Babel.
  const dirs = ["comments", "core", "es2015", "es2016", "es2017", "es2018",
    "es2019", "es2020", "es2021", "es2022", "es2024", "es2025", "es2026",
    "flow", "jsx", "typescript"];

  function findInputs(dir: string): string[] {
    return fs.readdirSync(dir, { withFileTypes: true }).reduce<string[]>((inputs, entry) => {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) return inputs.concat(findInputs(fullPath));
      return /^input\.([mc]?[jt]s|[jt]sx)$/.test(entry.name) ? inputs.concat(fullPath) : inputs;
    }, []);
  }

  // Options in a parent directory apply to all of the fixtures beneath it.
  function getOptions(dir: string): any {
    const file = path.join(dir, "options.json");
    const own = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {};
    return dir === fixturesDir ? own : { ...getOptions(path.dirname(dir)), ...own };
  }

  // Returns null for fixtures that are meant to be, or happen to be, invalid.
  function tryParse(parser: typeof parse, code: string, options: any) {
    try {
      return parser(code, options);
    } catch {
      return null;
    }
  }

  // Lists the properties holding child nodes that visitors would skip.
  function unvisitedFields(ast: any): string[] {
    const fields = new Set<string>();
    nodesIn(ast.program).forEach(node => {
      if (!(namedTypes as any)[node.type]) {
        fields.add(node.type);
        return;
      }
      const known = getFieldNames(node);
      Object.keys(node).forEach(key => {
        if (!known.includes(key) && !/[cC]omments$/.test(key) && nodesIn(node[key]).length > 0) {
          fields.add(node.type + "." + key);
        }
      });
    });
    return Array.from(fields);
  }

  dirs.forEach(dir => {
    it("handles the " + dir + " fixtures as well as Babel 7", function () {
      if (!parse8) {
        this.skip();
        return;
      }

      let compared = 0;
      const failures: string[] = [];

      findInputs(path.join(fixturesDir, dir)).forEach(file => {
        const { throws, ...options } = getOptions(path.dirname(file));
        if (throws) return;

        const code = fs.readFileSync(file, "utf8");
        // Many fixtures opt in to ImportExpression, which Babel 8 creates by
        // default. Prefer what Babel 7 does by default, so that this compares
        // the ASTs people get, unless the syntax needs the option.
        const { createImportExpressions, ...options7 } = options;
        const ast7 = tryParse(parse, code, options7) || tryParse(parse, code, options);
        const ast8 = tryParse(parse8, code, options);
        if (!ast7 || !ast8) return;
        compared += 1;

        const name = path.relative(fixturesDir, path.dirname(file));
        if (namedTypes.File.check(ast7, true) && !namedTypes.File.check(ast8, true)) {
          failures.push(name + ": deep check");
        }

        const unvisited7 = unvisitedFields(ast7);
        unvisitedFields(ast8).forEach(field => {
          if (!unvisited7.includes(field)) failures.push(name + ": unvisited " + field);
        });
      });

      assert.ok(compared > 0, "no fixtures compared");
      assert.deepStrictEqual(failures, []);
    });
  });
});

describe("Babel 8 type parameters and mapped types", function () {
  it("finds type parameters in the scope of a parsed Babel 8 AST", function () {
    if (!parse8) {
      this.skip();
      return;
    }

    const found: string[] = [];
    visit(parse8("function f<T>(x: T): T { return x }", { plugins: ["typescript"] }), {
      visitTSTypeReference(path) {
        found.push(path.scope.lookupType("T").node.type);
        return false;
      }
    });
    assert.deepStrictEqual(found, ["FunctionDeclaration", "FunctionDeclaration"]);
  });

  it("does not define JSX types in forks without JSX", function () {
    const custom = fork([es2022Def, flowDef]);
    assert.strictEqual((custom.namedTypes as any).JSXOpeningElement, undefined);
    assert.ok(custom.getFieldNames({ type: "OptionalCallExpression" }).includes("typeArguments"));
  });

  it("registers type parameters named by an Identifier with the scope", function () {
    const node = builders.classDeclaration.from({
      id: builders.identifier("A"),
      typeParameters: builders.tsTypeParameterDeclaration([
        builders.tsTypeParameter(builders.identifier("T")),
      ]),
      body: builders.classBody([]),
    });
    let visited = false;
    visit(builders.program([node]), {
      visitClassBody(path) {
        visited = true;
        assert.strictEqual(path.scope.lookupType("T")?.node, node);
        return false;
      }
    });
    assert.ok(visited);
  });

  it("requires key and constraint together in TSMappedType", function () {
    const key = builders.identifier("K");
    const constraint = builders.tsStringKeyword();
    const check = (fields: object) =>
      namedTypes.TSMappedType.check({ type: "TSMappedType", ...fields }, true);
    assert.strictEqual(check({ key, constraint }), true);
    assert.strictEqual(check({ typeParameter: builders.tsTypeParameter("K", constraint) }), true);
    assert.strictEqual(check({ key }), false);
    assert.strictEqual(check({ constraint }), false);
    assert.strictEqual(check({}), false);
    namedTypes.TSMappedType.assert(builders.tsMappedType.from({ key, constraint }), true);
  });
});
