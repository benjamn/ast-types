import { Fork } from "../types";
import babelCoreDef from "./babel-core";
import typeAnnotationsDef from "./type-annotations";
import typesPlugin from "../types";
import sharedPlugin, { maybeSetModuleExports } from "../shared";

export default function (fork: Fork) {
  // Since TypeScript is parsed by Babylon, include the core Babylon types
  // but omit the Flow-related types.
  fork.use(babelCoreDef);
  fork.use(typeAnnotationsDef);

  var types = fork.use(typesPlugin);
  var n = types.namedTypes;
  var def = types.Type.def;
  var or = types.Type.or;
  var defaults = fork.use(sharedPlugin).defaults;
  var StringLiteral = types.Type.from(function (value: any, deep?: any) {
    if (n.StringLiteral &&
        n.StringLiteral.check(value, deep)) {
      return true
    }
    if (n.Literal &&
        n.Literal.check(value, deep) &&
        typeof value.value === "string") {
      return true;
    }
    return false;
  }, "StringLiteral");

  def("TSType")
    .bases("Node");

  var TSEntityName = or(
    def("Identifier"),
    def("TSQualifiedName")
  );

  def("TSTypeReference")
    .bases("TSType", "TSHasOptionalTypeParameterInstantiation")
    .build("typeName", "typeParameters")
    .field("typeName", TSEntityName);

  // An abstract (non-buildable) base type that provide a commonly-needed
  // optional .typeParameters field.
  def("TSHasOptionalTypeParameterInstantiation")
    .field("typeParameters",
           or(def("TSTypeParameterInstantiation"), null),
           defaults["null"])
    .field("typeArguments",
           or(def("TSTypeParameterInstantiation"), null),
           defaults["null"]);

  // An abstract (non-buildable) base type that provide a commonly-needed
  // optional .typeParameters field.
  def("TSHasOptionalTypeParameters")
    .field("typeParameters",
           or(def("TSTypeParameterDeclaration"), null, void 0),
           defaults["null"]);

  // An abstract (non-buildable) base type that provide a commonly-needed
  // optional .typeAnnotation field.
  def("TSHasOptionalTypeAnnotation")
    .field("typeAnnotation",
           or(def("TSTypeAnnotation"), null),
           defaults["null"]);

  def("TSQualifiedName")
    .bases("Node")
    .build("left", "right")
    // Babel 8 represents the this in typeof this.x as a ThisExpression.
    .field("left", or(TSEntityName, def("ThisExpression")))
    .field("right", TSEntityName);

  def("TSAsExpression")
    .bases("Expression", "Pattern")
    .build("expression", "typeAnnotation")
    .field("expression", def("Expression"))
    .field("typeAnnotation", def("TSType"))
    .field("extra",
           or({ parenthesized: Boolean }, null),
           defaults["null"]);

  def("TSTypeCastExpression")
    .bases("Expression")
    .build("expression", "typeAnnotation")
    .field("expression", def("Expression"))
    .field("typeAnnotation", def("TSType"));

  def("TSSatisfiesExpression")
    .bases("Expression", "Pattern")
    .build("expression", "typeAnnotation")
    .field("expression", def("Expression"))
    .field("typeAnnotation", def("TSType"));

  def("TSNonNullExpression")
    .bases("Expression", "Pattern")
    .build("expression")
    .field("expression", def("Expression"));

  [ // Define all the simple keyword types.
    "TSAnyKeyword",
    "TSBigIntKeyword",
    "TSBooleanKeyword",
    "TSNeverKeyword",
    "TSNullKeyword",
    "TSNumberKeyword",
    "TSObjectKeyword",
    "TSStringKeyword",
    "TSSymbolKeyword",
    "TSUndefinedKeyword",
    "TSUnknownKeyword",
    "TSVoidKeyword",
    "TSIntrinsicKeyword",
    "TSThisType",
  ].forEach(keywordType => {
    def(keywordType)
      .bases("TSType")
      .build();
  });

  def("TSArrayType")
    .bases("TSType")
    .build("elementType")
    .field("elementType", def("TSType"))

  def("TSLiteralType")
    .bases("TSType")
    .build("literal")
    .field("literal", or(
      def("NumericLiteral"),
      def("StringLiteral"),
      def("BooleanLiteral"),
      def("TemplateLiteral"),
      def("UnaryExpression"),
      def("BigIntLiteral"),
    ));

  def("TemplateLiteral")
    // Babel 7 reuses TemplateLiteral for TypeScript template literal types.
    .field("expressions", or(
      [def("Expression")],
      [def("TSType")],
    ));

  def("TSTemplateLiteralType")
    .bases("TSType")
    .build("quasis", "types")
    .field("quasis", [def("TemplateElement")])
    .field("types", [def("TSType")]);

  ["TSUnionType",
   "TSIntersectionType",
  ].forEach(typeName => {
    def(typeName)
      .bases("TSType")
      .build("types")
      .field("types", [def("TSType")]);
  });

  def("TSConditionalType")
    .bases("TSType")
    .build("checkType", "extendsType", "trueType", "falseType")
    .field("checkType", def("TSType"))
    .field("extendsType", def("TSType"))
    .field("trueType", def("TSType"))
    .field("falseType", def("TSType"));

  def("TSInferType")
    .bases("TSType")
    .build("typeParameter")
    .field("typeParameter", def("TSTypeParameter"));

  def("TSParenthesizedType")
    .bases("TSType")
    .build("typeAnnotation")
    .field("typeAnnotation", def("TSType"));

  var ParametersType = [or(
    def("Identifier"),
    def("RestElement"),
    def("ArrayPattern"),
    def("ObjectPattern")
  )];

  // Require one spelling, without aliasing a child into both fields: visitors
  // must traverse and replace the actual Babel 7 or Babel 8 property once.
  // Register the modern field first so .from populates it before this default.
  // Returning null when both are missing preserves validation of required fields.
  function legacyFieldDefault(modernField: string) {
    return function (this: { [field: string]: any }) {
      return this[modernField] === void 0 ? null : void 0;
    };
  }

  ["TSFunctionType",
   "TSConstructorType",
  ].forEach(typeName => {
    def(typeName)
      .bases("TSType",
             "TSHasOptionalTypeParameters",
             "TSHasOptionalTypeAnnotation")
      .build("parameters", "typeAnnotation")
      .field("params", or(ParametersType, void 0), defaults["undefined"])
      .field("parameters", or(ParametersType, void 0), legacyFieldDefault("params"));
  });

  def("TSDeclareFunction")
    .bases("Declaration", "TSHasOptionalTypeParameters")
    .build("id", "params", "returnType")
    .field("declare", Boolean, defaults["false"])
    .field("async", Boolean, defaults["false"])
    .field("generator", Boolean, defaults["false"])
    .field("id", or(def("Identifier"), null), defaults["null"])
    .field("params", [def("Pattern")])
    // tSFunctionTypeAnnotationCommon
    .field("returnType",
           or(def("TSTypeAnnotation"),
              def("Noop"), // Still used?
              null),
           defaults["null"]);

  def("TSDeclareMethod")
    .bases("Declaration", "TSHasOptionalTypeParameters")
    .build("key", "params", "returnType")
    .field("async", Boolean, defaults["false"])
    .field("generator", Boolean, defaults["false"])
    .field("params", [def("Pattern")])
    // classMethodOrPropertyCommon
    .field("abstract", Boolean, defaults["false"])
    .field("accessibility",
           or("public", "private", "protected", void 0),
           defaults["undefined"])
    .field("static", Boolean, defaults["false"])
    .field("computed", Boolean, defaults["false"])
    .field("optional", Boolean, defaults["false"])
    .field("key", or(
      def("Identifier"),
      def("StringLiteral"),
      def("NumericLiteral"),
      // Only allowed if .computed is true.
      def("Expression")
    ))
    // classMethodOrDeclareMethodCommon
    .field("kind",
           or("get", "set", "method", "constructor"),
           function getDefault() { return "method"; })
    .field("access", // Not "accessibility"?
           or("public", "private", "protected", void 0),
           defaults["undefined"])
    .field("decorators",
           or([def("Decorator")], null),
           defaults["null"])
    // tSFunctionTypeAnnotationCommon
    .field("returnType",
           or(def("TSTypeAnnotation"),
              def("Noop"), // Still used?
              null),
           defaults["null"]);

  def("TSMappedType")
    .bases("TSType")
    .build("typeParameter", "typeAnnotation")
    .field("readonly", or(Boolean, "+", "-"), defaults["false"])
    // Babel 8 replaces typeParameter with key and constraint, which must
    // appear together.
    .field("key", or(def("Identifier"), void 0), defaults["undefined"])
    .field("constraint", or(def("TSType"), void 0),
           function (this: { [field: string]: any }) {
             return this.key === void 0 ? void 0 : null;
           })
    .field("typeParameter", or(def("TSTypeParameter"), void 0), legacyFieldDefault("key"))
    .field("nameType", or(def("TSType"), null), defaults["null"])
    .field("optional", or(Boolean, "+", "-"), defaults["false"])
    .field("typeAnnotation",
           or(def("TSType"), null),
           defaults["null"]);

  def("TSTupleType")
    .bases("TSType")
    .build("elementTypes")
    .field("elementTypes", [or(
      def("TSType"),
      def("TSNamedTupleMember")
    )]);

  def("TSNamedTupleMember")
    .bases("TSType")
    .build("label", "elementType", "optional")
    .field("label", def("Identifier"))
    .field("optional", Boolean, defaults["false"])
    .field("elementType", def("TSType"));

  def("TSRestType")
    .bases("TSType")
    .build("typeAnnotation")
    .field("typeAnnotation", def("TSType"));

  def("TSOptionalType")
    .bases("TSType")
    .build("typeAnnotation")
    .field("typeAnnotation", def("TSType"));

  def("TSIndexedAccessType")
    .bases("TSType")
    .build("objectType", "indexType")
    .field("objectType", def("TSType"))
    .field("indexType", def("TSType"))

  def("TSTypeOperator")
    .bases("TSType")
    .build("operator", "typeAnnotation")
    .field("operator", String)
    .field("typeAnnotation", def("TSType"));

  def("TSTypeAnnotation")
    .bases("Node")
    .build("typeAnnotation")
    .field("typeAnnotation",
           or(def("TSType"),
              def("TSTypeAnnotation")));

  def("TSIndexSignature")
    .bases("Declaration", "TSHasOptionalTypeAnnotation")
    .build("parameters", "typeAnnotation")
    .field("parameters", [def("Identifier")]) // Length === 1
    .field("readonly", Boolean, defaults["false"]);

  def("TSPropertySignature")
    .bases("Declaration", "TSHasOptionalTypeAnnotation")
    .build("key", "typeAnnotation", "optional")
    .field("key", def("Expression"))
    .field("computed", Boolean, defaults["false"])
    .field("readonly", Boolean, defaults["false"])
    .field("optional", Boolean, defaults["false"])
    .field("initializer",
           or(def("Expression"), null),
           defaults["null"]);

  def("TSMethodSignature")
    .bases("Declaration",
           "TSHasOptionalTypeParameters",
           "TSHasOptionalTypeAnnotation")
    .build("key", "parameters", "typeAnnotation")
    .field("key", def("Expression"))
    .field("computed", Boolean, defaults["false"])
    .field("optional", Boolean, defaults["false"])
    .field("params", or(ParametersType, void 0), defaults["undefined"])
    .field("parameters", or(ParametersType, void 0), legacyFieldDefault("params"));

  def("TSTypePredicate")
    .bases("TSTypeAnnotation", "TSType")
    .build("parameterName", "typeAnnotation", "asserts")
    .field("parameterName",
           or(def("Identifier"),
              def("TSThisType")))
    .field("typeAnnotation", or(def("TSTypeAnnotation"), null),
           defaults["null"])
    .field("asserts", Boolean, defaults["false"]);

  ["TSCallSignatureDeclaration",
   "TSConstructSignatureDeclaration",
  ].forEach(typeName => {
    def(typeName)
      .bases("Declaration",
             "TSHasOptionalTypeParameters",
             "TSHasOptionalTypeAnnotation")
      .build("parameters", "typeAnnotation")
      .field("params", or(ParametersType, void 0), defaults["undefined"])
      .field("parameters", or(ParametersType, void 0), legacyFieldDefault("params"));
  });

  ["TSFunctionType",
   "TSConstructorType",
   "TSMethodSignature",
   "TSCallSignatureDeclaration",
   "TSConstructSignatureDeclaration",
  ].forEach(typeName => {
    def(typeName)
      .field("returnType", or(def("TSTypeAnnotation"), null), defaults["null"]);
  });

  def("TSEnumMember")
    .bases("Node")
    .build("id", "initializer")
    .field("id", or(def("Identifier"), StringLiteral))
    .field("initializer",
           or(def("Expression"), null),
           defaults["null"]);

  // The .typeParameters field holds the type arguments of an instantiation
  // expression, e.g. typeof fn<string>.
  def("TSTypeQuery")
    .bases("TSType", "TSHasOptionalTypeParameterInstantiation")
    .build("exprName")
    .field("exprName", or(
      TSEntityName,
      def("TSImportType"),
      // Babel 8 represents typeof this with a ThisExpression.
      def("ThisExpression"),
    ));

  // Inferred from Babylon's tsParseTypeMember method.
  var TSTypeMember = or(
    def("TSCallSignatureDeclaration"),
    def("TSConstructSignatureDeclaration"),
    def("TSIndexSignature"),
    def("TSMethodSignature"),
    def("TSPropertySignature")
  );

  def("TSTypeLiteral")
    .bases("TSType")
    .build("members")
    .field("members", [TSTypeMember]);

  def("TSTypeParameter")
    .bases("Identifier")
    .build("name", "constraint", "default")
    .field("name", or(def("Identifier"), String))
    .field("constraint", or(def("TSType"), void 0), defaults["undefined"])
    .field("default", or(def("TSType"), void 0), defaults["undefined"]);

  def("TSTypeAssertion")
    .bases("Expression", "Pattern")
    .build("typeAnnotation", "expression")
    .field("typeAnnotation", def("TSType"))
    .field("expression", def("Expression"))
    .field("extra",
           or({ parenthesized: Boolean }, null),
           defaults["null"]);

  def("TSTypeParameterDeclaration")
    .bases("Declaration")
    .build("params")
    .field("params", [def("TSTypeParameter")]);

  def("TSInstantiationExpression")
    .bases("Expression", "TSHasOptionalTypeParameterInstantiation")
    .build("expression", "typeParameters")
    .field("expression", def("Expression"));

  def("TSTypeParameterInstantiation")
    .bases("Node")
    .build("params")
    .field("params", [def("TSType")]);

  def("TSEnumDeclaration")
    .bases("Declaration")
    .build("id", "members")
    .field("id", def("Identifier"))
    .field("const", Boolean, defaults["false"])
    .field("declare", Boolean, defaults["false"])
    .field("body", or(def("TSEnumBody"), void 0), defaults["undefined"])
    .field("members", or([def("TSEnumMember")], void 0), legacyFieldDefault("body"))
    .field("initializer",
           or(def("Expression"), null),
           defaults["null"]);

  def("TSEnumBody")
    .bases("Node")
    .build("members")
    .field("members", [def("TSEnumMember")]);

  def("TSTypeAliasDeclaration")
    .bases("Declaration", "TSHasOptionalTypeParameters")
    .build("id", "typeAnnotation")
    .field("id", def("Identifier"))
    .field("declare", Boolean, defaults["false"])
    .field("typeAnnotation", def("TSType"));

  def("TSModuleBlock")
    .bases("Node")
    .build("body")
    .field("body", [def("Statement")]);

  def("TSModuleDeclaration")
    .bases("Declaration")
    .build("id", "body")
    .field("id", or(StringLiteral, TSEntityName))
    .field("declare", Boolean, defaults["false"])
    .field("global", Boolean, defaults["false"])
    .field("body",
           or(def("TSModuleBlock"),
              def("TSModuleDeclaration"),
              null),
           defaults["null"]);

  def("TSImportType")
    .bases("TSType", "TSHasOptionalTypeParameterInstantiation")
    .build("argument", "qualifier", "typeParameters")
    .field("source", or(StringLiteral, void 0), defaults["undefined"])
    .field("argument", or(StringLiteral, void 0), legacyFieldDefault("source"))
    .field("qualifier", or(TSEntityName, void 0), defaults["undefined"])
    // Import attributes, e.g. import("./m", { with: { type: "json" } }).
    .field("options", or(def("Expression"), null), defaults["null"]);

  def("TSImportEqualsDeclaration")
    .bases("Declaration")
    .build("id", "moduleReference")
    .field("id", def("Identifier"))
    .field("isExport", Boolean, defaults["false"])
    .field("moduleReference",
           or(TSEntityName,
              def("TSExternalModuleReference")));

  def("TSExternalModuleReference")
    .bases("Declaration")
    .build("expression")
    .field("expression", StringLiteral);

  def("TSExportAssignment")
    .bases("Statement")
    .build("expression")
    .field("expression", def("Expression"));

  def("TSNamespaceExportDeclaration")
    .bases("Declaration")
    .build("id")
    .field("id", def("Identifier"));

  def("TSInterfaceBody")
    .bases("Node")
    .build("body")
    .field("body", [TSTypeMember]);

  def("TSExpressionWithTypeArguments")
    .bases("TSType", "TSHasOptionalTypeParameterInstantiation")
    .build("expression", "typeParameters")
    .field("expression", TSEntityName);

  // Babel 8 replaces TSExpressionWithTypeArguments with these two types,
  // depending on whether the clause belongs to a class or an interface.
  ["TSClassImplements",
   "TSInterfaceHeritage",
  ].forEach(typeName => {
    def(typeName)
      .bases("Node", "TSHasOptionalTypeParameterInstantiation")
      .build("expression", "typeArguments")
      .field("expression", def("Expression"));
  });

  def("TSInterfaceDeclaration")
    .bases("Declaration", "TSHasOptionalTypeParameters")
    .build("id", "body")
    .field("id", TSEntityName)
    .field("declare", Boolean, defaults["false"])
    .field("extends",
           or([def("TSExpressionWithTypeArguments")],
              [def("TSInterfaceHeritage")],
              null),
           defaults["null"])
    .field("body", def("TSInterfaceBody"));

  def("TSParameterProperty")
    .bases("Pattern")
    .build("parameter")
    .field("accessibility",
           or("public", "private", "protected", void 0),
           defaults["undefined"])
    .field("readonly", Boolean, defaults["false"])
    .field("parameter", or(def("Identifier"),
                           def("AssignmentPattern")))
    .field("decorators",
           or([def("Decorator")], null, void 0),
           defaults["undefined"]);

  def("ClassProperty")
    .field("access", // Not "accessibility"?
           or("public", "private", "protected", void 0),
           defaults["undefined"]);

  def("ClassAccessorProperty")
    .bases("Declaration", "TSHasOptionalTypeAnnotation");

  // The remaining types are how typescript-eslint represents class members.

  ["MethodDefinition",
   "PropertyDefinition",
   "AccessorProperty",
  ].forEach(typeName => {
    def(typeName)
      .field("accessibility",
             or("public", "private", "protected", null, void 0),
             defaults["undefined"])
      .field("optional", or(Boolean, void 0), defaults["undefined"])
      .field("override", or(Boolean, void 0), defaults["undefined"]);
  });

  ["PropertyDefinition",
   "AccessorProperty",
  ].forEach(typeName => {
    def(typeName)
      .field("declare", or(Boolean, void 0), defaults["undefined"])
      .field("definite", or(Boolean, void 0), defaults["undefined"])
      .field("readonly", or(Boolean, void 0), defaults["undefined"]);
  });

  // The value of a method without a body: an overload signature or an abstract
  // method. Like TSDeclareMethod, this is not a Function, because visitors
  // expect a Function to have a body.
  def("TSEmptyBodyFunctionExpression")
    .bases("Node", "TSHasOptionalTypeParameters")
    .build("params", "returnType")
    .field("id", or(def("Identifier"), null), defaults["null"])
    .field("params", [def("Pattern")])
    .field("body", null, defaults["null"])
    .field("async", Boolean, defaults["false"])
    .field("generator", Boolean, defaults["false"])
    .field("expression", Boolean, defaults["false"])
    .field("returnType", or(def("TSTypeAnnotation"), null, void 0), defaults["undefined"]);

  def("MethodDefinition")
    .field("value", or(def("Function"), def("TSEmptyBodyFunctionExpression")));

  def("TSAbstractMethodDefinition")
    .bases("MethodDefinition")
    .build("kind", "key", "value", "static");

  def("TSAbstractPropertyDefinition")
    .bases("PropertyDefinition")
    .build("key", "typeAnnotation")
    .field("value", null, defaults["null"]);

  def("TSAbstractAccessorProperty")
    .bases("AccessorProperty")
    .build("key", "typeAnnotation")
    .field("value", null, defaults["null"]);

  def("CallExpression")
    .bases("TSHasOptionalTypeParameterInstantiation");

  def("NewExpression")
    .bases("TSHasOptionalTypeParameterInstantiation");

  def("TaggedTemplateExpression")
    .bases("TSHasOptionalTypeParameterInstantiation");

  // TypeScript allows optional binding patterns in parameter positions,
  // e.g. function f([a, b]?: [number, number]) {}
  ["ArrayPattern",
   "ObjectPattern",
   "AssignmentPattern",
  ].forEach(typeName => {
    def(typeName)
      .field("optional", Boolean, defaults["false"]);
  });

  // Defined already in es6 and babel-core.
  def("ClassBody")
    .field("body", [or(
      def("MethodDefinition"),
      def("VariableDeclarator"),
      def("ClassPropertyDefinition"),
      def("ClassProperty"),
      def("ClassPrivateProperty"),
      def("ClassAccessorProperty"),
      def("ClassMethod"),
      def("ClassPrivateMethod"),
      def("StaticBlock"),
      // Just need to add these types:
      def("TSDeclareMethod"),
      TSTypeMember
    )]);
};

maybeSetModuleExports(() => module);
