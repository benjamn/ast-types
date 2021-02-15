import path from "path";
import { parse as rawBabelParse } from "@babel/parser";
import { parse as acornParse } from "acorn";
import fs from "fs";
import { parse as esprimaParse } from "esprima";
import { parse as reifyBabylonParse } from "reify/lib/parsers/babylon";
import { namedTypes as n } from "../main";

export type Parser = "esprima" | "babylon" | "babel-parser" | "acorn";

export function validateECMAScript(
  file: string,
  skipList: Partial<Record<Parser, boolean>> = {}
) {
  const fullPath = path.join(__dirname, "..", "..", "src", file);
  const readCode = () => fs.readFileSync(fullPath, "utf8");

  function validate(parser: Parser, name: string, check: (code: string) => void) {
    if (!skipList[parser]) {
      it(`should validate ${file} with ${name}`, () => check(readCode()));
    }
  }

  validate("esprima", "Esprima", code => {
    n.Program.assert(esprimaParse(code), true);
    n.Program.assert(esprimaParse(code, { loc: true }), true);
  });

  validate("babylon", "Babylon", code => {
    n.Program.assert(babylonParse(code), true);
  });

  validate("babel-parser", "@babel/parser", code => {
    n.Program.assert(babelParse(code), true);
  });

  validate("acorn", "acorn", code => {
    n.Program.assert(acornParse(code, {
      sourceType: "module",
      ecmaVersion: "latest",
    }), true);
  });
}

function babelParse(source: string) {
  return rawBabelParse(source, {
    sourceType: "module",
    plugins: ["typescript"],
  }).program;
}

export function babylonParse(source: any, options?: any) {
  var ast = reifyBabylonParse(source, options);
  if (ast.type === "File") ast = ast.program;
  return ast;
}

export { esprimaParse };

// Helper for determining if we should care that a given type is not defined yet.
// TODO Periodically revisit this as proposals advance.
export function isEarlyStageProposalType(typeName: string) {
  switch (typeName) {
    // The pipeline operator syntax is still at Stage 1:
    // https://github.com/tc39/proposals#stage-1
    case "PipelineTopicExpression":
    case "PipelineBareFunction":
    case "PipelinePrimaryTopicReference":
    // A Babel-specific AST innovation:
    // https://github.com/babel/babel/pull/9364
    case "Placeholder":
    // Partial application proposal (stage 1):
    // https://github.com/babel/babel/pull/9474
    case "ArgumentPlaceholder":
      return true;
    default:
      return false;
  }
}

export function hasNonEmptyErrorsArray(
  value: any
): value is { errors: [any, ...any[]] } {
  return !!(
    value &&
    typeof value === "object" &&
    Array.isArray(value.errors) &&
    value.errors.length > 0
  );
}
