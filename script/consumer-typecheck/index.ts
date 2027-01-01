// A minimal consumer of the published package surface (lib/main), compiled
// by script/run-tests.sh with the oldest supported TypeScript (4.4), the
// pinned TypeScript, and a current TypeScript 5.x, all under
// --isolatedModules. This catches declaration-file
// problems that only show up in downstream projects, such as an import
// that conflicts with a local value (TS2865, TypeScript >= 5.4; see #948).

import {
  builders as b,
  namedTypes as n,
  NodePath,
  Type,
  builders,
  visit,
} from "../../lib/main";

const id = b.identifier("x");
n.Identifier.assert(id);

const typeOperator = b.tsTypeOperator("keyof", b.tsTypeReference(id));
n.TSTypeOperator.assert(typeOperator);
// @ts-expect-error The type annotation is required.
b.tsTypeOperator("keyof");

// These names must work both as values and as (generic) types.
const path: NodePath<n.Identifier> = new NodePath(id);
const type: Type<n.Identifier> = n.Identifier;
const bs: builders = b;

visit(id, {
  visitIdentifier(p) {
    void p.node.name;
    return false;
  },
});

export { path, type, bs };

// New Babel 8 shapes must be available from the published declarations too.
const template: n.TSTemplateLiteralType = b.tsTemplateLiteralType(
  [b.templateElement({ raw: "", cooked: "" }, true)],
  [],
);
const enumBody: n.TSEnumBody = b.tsEnumBody([
  b.tsEnumMember(b.identifier("A")),
]);
const babel8Enum: n.TSEnumDeclaration = b.tsEnumDeclaration.from({
  id: b.identifier("E"), body: enumBody,
});
const babel8Function: n.TSFunctionType = b.tsFunctionType.from({
  params: [b.identifier("x")], returnType: b.tsTypeAnnotation(b.tsStringKeyword()),
});
const legacyFunctionWithReturn: n.TSFunctionType = b.tsFunctionType(
  [b.identifier("x")],
  b.tsTypeAnnotation(b.tsStringKeyword()),
);
const legacyConstructorWithReturn: n.TSConstructorType = b.tsConstructorType(
  [b.identifier("x")],
  b.tsTypeAnnotation(b.tsStringKeyword()),
);
void legacyFunctionWithReturn;
void legacyConstructorWithReturn;
const babel8Import: n.TSImportType = b.tsImportType.from({
  source: b.stringLiteral("module"),
});
visit(template, {
  visitTSTemplateLiteralType(p) {
    void p.node.types;
    this.traverse(p);
  },
});

export { template, babel8Enum, babel8Function, babel8Import };

// Conditional .from defaults must not make positional arguments optional.
// @ts-expect-error Positional function types still require parameters.
b.tsFunctionType();
// @ts-expect-error Positional enums still require their members array.
b.tsEnumDeclaration(b.identifier("E"));
// @ts-expect-error Positional imports still require their source argument.
b.tsImportType();
// @ts-expect-error An explicit undefined cannot supply positional parameters.
b.tsFunctionType(undefined);
// @ts-expect-error An explicit undefined cannot supply positional enum members.
b.tsEnumDeclaration(b.identifier("E"), undefined);
// @ts-expect-error An explicit undefined cannot supply the positional source.
b.tsImportType(undefined);

const babel8Heritage: n.TSInterfaceDeclaration = b.tsInterfaceDeclaration.from({
  id: b.identifier("A"),
  extends: [b.tsInterfaceHeritage(b.identifier("B"))],
  body: b.tsInterfaceBody([]),
});
const babel8Mapped: n.TSMappedType = b.tsMappedType.from({
  key: b.identifier("K"), constraint: b.tsStringKeyword(),
});
export { babel8Heritage, babel8Mapped };
// @ts-expect-error Positional mapped types still require their type parameter.
b.tsMappedType();
