import assert from "assert";
import { parse } from "@babel/parser";
import { namedTypes, visit, builders } from "../main";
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
    const oldFunction = builders.tsFunctionType([parameter]);
    assert.deepStrictEqual(oldFunction.parameters, [parameter]);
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
});
