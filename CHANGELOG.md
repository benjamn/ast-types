# Changelog

Notable changes to `ast-types`, newest first. Entries under **Unreleased**
describe what is on `master` but not yet published to npm.

## v0.17.0 (2026-12-28)

### Babel 8 support

ASTs from `@babel/parser` 8 now validate and traverse as well as those from
Babel 7, which remain fully supported. Neither version is a dependency.

- New node types: `TSTemplateLiteralType`, `TSEnumBody`,
  `TSClassImplements` and `TSInterfaceHeritage`.
- Renamed fields, accepted alongside the Babel 7 names: `params` and
  `returnType` on TypeScript function and signature types, `typeArguments`,
  `superTypeArguments` on classes, `TSImportType.source`,
  `TSEnumDeclaration.body`, and `TSMappedType.key` and `constraint`.
- `BigIntLiteral.value` and `extra.rawValue` may be native BigInts.
- `typeof this` types may contain a `ThisExpression`.
- `scope.lookupType` finds TypeScript type parameters whose `name` is an
  `Identifier`.
- `TSMappedType.nameType` (`as` clauses) is now visited, for both versions.
- `ImportExpression.options` (import attributes, as in
  `import("./m", { with: { type: "json" } })`) is now visited. Babel 8
  creates `ImportExpression` nodes by default.

### ESTree class members

Visiting a class with fields no longer throws `did not recognize object of
type "PropertyDefinition"` for ASTs from ESTree parsers such as `acorn`,
`espree` and `typescript-eslint`.

- New ESTree node types: `PropertyDefinition`, `PrivateIdentifier` and
  `AccessorProperty`.
- New `typescript-eslint` node types: `TSAbstractPropertyDefinition`,
  `TSAbstractAccessorProperty`, `TSAbstractMethodDefinition`, and
  `TSEmptyBodyFunctionExpression` for methods without a body.
- `PropertyDefinition` is a kind of `ClassProperty`, and `AccessorProperty` a
  kind of `ClassAccessorProperty`, so `visitClassProperty` and
  `visitClassAccessorProperty` also visit them.
- `MethodDefinition` has new optional `accessibility`, `optional` and
  `override` fields, as produced by `typescript-eslint`.

### Type changes to be aware of

The generated `parameters`, `members`, `argument` and `typeParameter`
properties are now optional on the types where Babel 8 uses `params`,
`body`, `source`, or `key` and `constraint` instead, so TypeScript code
reading them must handle their absence. Positional builders keep their
arguments and still produce the Babel 7 shapes; use `.from` to build the
Babel 8 shapes.

`MethodDefinition.value` may now be a `TSEmptyBodyFunctionExpression`, whose
`body` is `null`, so TypeScript code reading `value.body` must check for that.

### Visiting order

The `typeArguments` of Flow calls, as in `f<T>(x)`, are now visited before the
callee and arguments instead of after them. The same goes for `new` and
optional calls. This matches the existing order for TypeScript ASTs from
Babel 7.

### Bug fixes

- The `attributes` of `import` and `export` declarations, as in
  `import x from "./x.json" with { type: "json" }`, are now visited.
- The `decorators` of class and object properties, and of parameters, as in
  `@Input() name` and `constructor(@Inject() service)`, are now visited.
- Builders no longer drop the `phase` of `ImportDeclaration` and
  `ImportExpression` nodes, as in `import.source("x")`.
- Visiting or building a class no longer gives it an empty `implements`
  array, which `@babel/generator` prints as `class C implements {}`. The
  property is now `undefined` when a class has no `implements` clause.
- Likewise, `import` and `export` declarations no longer gain an empty
  `assertions` array, which made `@babel/generator` 7 print import attributes
  with the obsolete `assert` keyword instead of `with`. The property is
  now `undefined` when absent.

## v0.16.4 (2026-12-28)

### Bug fixes

- Scope lookup no longer throws inside a `catch` clause without a
  parameter (`try {} catch {}`).
- Declarations in the body of a `catch` clause without a parameter, or with
  a destructured one, are no longer missing from the enclosing scope.
- `builders.regExpLiteral` now sets `extra.raw` to the source of the
  regular expression instead of `/undefined/`.
- `builders.tsTypeOperator` now takes its required `typeAnnotation` as a
  second argument, as in `b.tsTypeOperator("keyof", type)`. Calling it with
  only an operator always threw, and is now a TypeScript error as well.

### Performance

- Type checks look up node types and their supertypes in a `Map` and a
  `Set`, which is slightly faster than using plain objects.

## v0.16.3 (2026-08-30)

### Syntax support

Register fields that current parsers (Babel, and Oxc as normalized by
recast's proposed Oxc integration) emit but ast-types did not define, so
visitors traverse the subtrees and deep checks accept the nodes:

- `TaggedTemplateExpression.typeParameters` and `TSTypeQuery.typeParameters`,
  for TypeScript instantiation expressions (`f<T>` as a value, `typeof f<T>`).
- `JSXOpeningElement.typeParameters`, for explicit JSX type arguments
  (`<Component<T> />`).
- `ArrayPattern.typeAnnotation` and `AssignmentPattern.typeAnnotation`
  (shared Flow/TS definitions).
- `ArrayPattern.optional`, `ObjectPattern.optional` and
  `AssignmentPattern.optional`.
- `ClassDeclaration.decorators` and `ClassExpression.decorators`.
- `TSImportType.options`, for import attributes in `import(...)` types.
- `VariableDeclaration.kind` now allows `"using"` and `"await using"`
  (explicit resource management).

Each addition is covered by tests that parse the actual syntax with
`@babel/parser` and deep-assert the resulting `Program`, plus builder
tests for node shapes `@babel/parser` cannot produce directly.

## v0.16.2 (2026-08-30)

### Syntax support

- `CallExpression`, `NewExpression` and `OptionalCallExpression` now carry
  `typeParameters` (TypeScript type arguments such as `f<T>()`), and the
  visitor traverses them. Contributed by Lenz Weber-Tronic in #954; fixes
  #343 and facebook/jscodeshift#389.
- Support `export type * from "mod"` and `export type * as ns from "mod"`
  (TypeScript 5.0). `ExportAllDeclaration` and `ExportNamedDeclaration`
  gain an `exportKind` field (`"value" | "type"`, default `"value"`),
  mirroring `ImportDeclaration.importKind`.
- `ExportNamedDeclaration.specifiers` now accepts `ExportNamespaceSpecifier`,
  `ExportDefaultSpecifier` and `ExportBatchSpecifier`, matching Babel's
  representation of `export * as ns from "mod"`.
- `ExportNamespaceSpecifier.exported` may be a string `Literal`, per ES2022
  arbitrary module namespace names (`export * as "ns" from "mod"`).
- `ExportNamedDeclaration.declaration` now defaults to `null`, so Babel
  ASTs that omit the property for specifier-only exports validate.

### Fixes

- `lib/main.d.ts` no longer imports `Type`, `NodePath` and `builders`
  under the same names as the values it declares, which TypeScript 5.4 and
  later reject under `isolatedModules` (TS2865). The fix uses only plain
  aliased imports, so no currently supported TypeScript version loses
  support. As a side effect, `Type` and `NodePath` imported from the
  package are now usable as generic types (`Type<T>`, `NodePath<N>`).
  Fixes #948; builds on #950 by @snowystinger.
- The test suite now type-checks a small consumer of the published
  declarations with TypeScript 4.4 (the oldest supported version), the
  pinned TypeScript, and TypeScript 5.x, all under `isolatedModules`, so
  declaration-file regressions fail in CI.

### Type changes to be aware of

Runtime behavior and builder signatures are unchanged; the changes above
only widen what is accepted. Two generated TypeScript types are wider than
before, which can affect downstream code that narrowed on the old type:

- Code that reads `specifier.local` on every element of
  `ExportNamedDeclaration.specifiers` needs a
  `namedTypes.ExportSpecifier.check(specifier)` guard.
- Code that reads `exported.name` on an `ExportNamespaceSpecifier` needs to
  check for `Identifier` first.

### Testing and infrastructure

- Bump `@babel/parser` (dev dependency) from 7.20.5 to 7.29.8, which also
  updates the Babel fixture corpus the tests validate against.
- Honor `sourceType` from Babel fixture `options.json` files, and fix a
  null dereference when comparing expected parse errors.
- Update test-only dependencies: `glob` 10, `rimraf` 5, `mocha` 11,
  `ts-node`, `@types/mocha`, `@types/esprima`. Enable `skipLibCheck` so
  `tsc` no longer type-checks `node_modules` declarations.
- Modernize the GitHub Actions workflow: Node.js 18, 20, 22 and 24,
  `npm ci`, and a check that `src/gen/` is up to date with `src/def/`.
- Publish from GitHub Actions using npm trusted publishing, triggered by
  publishing a GitHub release whose tag is the package version prefixed
  with `v`. Releases carry npm provenance attestations, and no npm token
  is stored in the repository. A release marked as a pre-release publishes
  under the `next` dist-tag, and an ordinary release under `latest`.

## v0.16.1 and earlier

See the `v*` git tags and the commit history between them.
