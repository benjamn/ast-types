import { Fork } from "../types";
import typesPlugin from "../types";
import sharedPlugin, { maybeSetModuleExports } from "../shared";
import es2022Def from "./es2022";

export default function (fork: Fork) {
  fork.use(es2022Def);

  const types = fork.use(typesPlugin);
  const Type = types.Type;
  const def = types.Type.def;
  const or = Type.or;

  const shared = fork.use(sharedPlugin);
  const defaults = shared.defaults;

  def("AwaitExpression")
    .build("argument", "all")
    .field("argument", or(def("Expression"), null))
    .field("all", Boolean, defaults["false"]);

  // Decorators
  def("Decorator")
    .bases("Node")
    .build("expression")
    .field("expression", def("Expression"));

  def("Property")
    .field("decorators",
           or([def("Decorator")], null),
           defaults["null"]);

  def("MethodDefinition")
    .field("decorators",
           or([def("Decorator")], null),
           defaults["null"]);

  ["ClassDeclaration",
   "ClassExpression",
  ].forEach(typeName => {
    def(typeName)
      .field("decorators",
             or([def("Decorator")], null),
             defaults["null"]);
  });

  // Properties and parameters. (ObjectPattern has its own definition in
  // ./babel-core.ts.) These are left undefined when absent, because
  // some of them, like Identifier, are among the most common nodes.
  ["ClassProperty",
   "ObjectProperty",
   "Identifier",
   "AssignmentPattern",
   "ArrayPattern",
   "RestElement",
  ].forEach(typeName => {
    def(typeName)
      .field("decorators",
             or([def("Decorator")], null, void 0),
             defaults["undefined"]);
  });

  // https://github.com/tc39/proposal-source-phase-imports
  // https://github.com/tc39/proposal-defer-import-eval
  ["ImportDeclaration",
   "ImportExpression",
  ].forEach(typeName => {
    def(typeName)
      .field("phase", or("source", "defer", null, void 0), defaults["undefined"]);
  });

  // Explicit resource management: using x = ..., await using y = ...
  def("VariableDeclaration")
    .field("kind", or("var", "let", "const", "using", "await using"));

  // Private names
  def("PrivateName")
    .bases("Expression", "Pattern")
    .build("id")
    .field("id", def("Identifier"));

  def("ClassPrivateProperty")
    .bases("ClassProperty")
    .build("key", "value")
    .field("key", def("PrivateName"))
    .field("value", or(def("Expression"), null), defaults["null"]);

  // https://github.com/tc39/proposal-import-attributes
  def("ImportAttribute")
    .bases("Node")
    .build("key", "value")
    .field("key", or(def("Identifier"), def("Literal")))
    .field("value", def("Expression"));

  [ "ImportDeclaration",
    "ExportAllDeclaration",
    "ExportNamedDeclaration",
  ].forEach(decl => {
    // Older parsers use the original name, assertions. Neither field defaults
    // to an empty array, because the presence of either one affects how Babel
    // prints the other: empty attributes hide assertions, and empty assertions
    // print attributes with the obsolete `assert` keyword.
    def(decl)
      .field("attributes", or([def("ImportAttribute")], void 0), defaults["undefined"])
      .field("assertions", or([def("ImportAttribute")], void 0), defaults["undefined"]);
  });

  // https://github.com/tc39/proposal-record-tuple
  // https://github.com/babel/babel/pull/10865
  def("RecordExpression")
    .bases("Expression")
    .build("properties")
    .field("properties", [or(
      def("ObjectProperty"),
      def("ObjectMethod"),
      def("SpreadElement"),
    )]);
  def("TupleExpression")
    .bases("Expression")
    .build("elements")
    .field("elements", [or(
      def("Expression"),
      def("SpreadElement"),
      null,
    )]);

  // https://github.com/tc39/proposal-js-module-blocks
  // https://github.com/babel/babel/pull/12469
  def("ModuleExpression")
    .bases("Node")
    .build("body")
    .field("body", def("Program"));
};

maybeSetModuleExports(() => module);
