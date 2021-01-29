import { Fork } from "../types";
import es2021Def from "./es2021";
import typesPlugin from "../types";
import sharedPlugin, { maybeSetModuleExports } from "../shared";

export default function (fork: Fork) {
  fork.use(es2021Def);

  const types = fork.use(typesPlugin);
  const def = types.Type.def;
  const or = types.Type.or;
  const defaults = fork.use(sharedPlugin).defaults;

  def("StaticBlock")
    .bases("Declaration")
    .build("body")
    .field("body", [def("Statement")]);

  // The ESTree counterparts of Babel's PrivateName and ClassProperty.
  // https://github.com/estree/estree/blob/master/es2022.md#classes

  // Like PrivateName, this is an Expression so that it can be a class member
  // key, a MemberExpression property, or the left side of `#x in obj`.
  def("PrivateIdentifier")
    .bases("Expression")
    .build("name")
    .field("name", String); // Without the leading #

  def("PropertyDefinition")
    .bases("ClassProperty")
    .build("key", "value", "computed", "static")
    .field("value", or(def("Expression"), null), defaults["null"])
    .field("static", Boolean, defaults["false"]);
}

maybeSetModuleExports(() => module);
