// Parsed with @babel/parser 8.1.2 or 8.1.9; only source locations were omitted.
// These snapshots keep the regular suite compatible with older Node versions.
const fixtures: { name: string; code: string; node: any }[] = [
  {
    "name": "template type",
    "code": "type L = `a${string}`",
    "node": {
      "type": "TSTemplateLiteralType",
      "types": [
        {
          "type": "TSStringKeyword"
        }
      ],
      "quasis": [
        {
          "type": "TemplateElement",
          "value": {
            "raw": "a",
            "cooked": "a"
          },
          "tail": false
        },
        {
          "type": "TemplateElement",
          "value": {
            "raw": "",
            "cooked": ""
          },
          "tail": true
        }
      ]
    }
  },
  {
    "name": "bigint literal",
    "code": "10n",
    "node": {
      "type": "BigIntLiteral",
      "extra": {
        "rawValue": BigInt("10"),
        "raw": "10n"
      },
      "value": BigInt("10")
    }
  },
  {
    "name": "constructor type",
    "code": "let f: new () => X",
    "node": {
      "type": "TSConstructorType",
      "abstract": false,
      "params": [],
      "returnType": {
        "type": "TSTypeAnnotation",
        "typeAnnotation": {
          "type": "TSTypeReference",
          "typeName": {
            "type": "Identifier",
            "name": "X"
          }
        }
      }
    }
  },
  {
    "name": "method signature",
    "code": "type A = { m(x: number): void }",
    "node": {
      "type": "TSMethodSignature",
      "key": {
        "type": "Identifier",
        "name": "m"
      },
      "computed": false,
      "params": [
        {
          "type": "Identifier",
          "name": "x",
          "typeAnnotation": {
            "type": "TSTypeAnnotation",
            "typeAnnotation": {
              "type": "TSNumberKeyword"
            }
          }
        }
      ],
      "returnType": {
        "type": "TSTypeAnnotation",
        "typeAnnotation": {
          "type": "TSVoidKeyword"
        }
      },
      "kind": "method"
    }
  },
  {
    "name": "import type",
    "code": "type G = typeof import('x')",
    "node": {
      "type": "TSImportType",
      "source": {
        "type": "StringLiteral",
        "extra": {
          "rawValue": "x",
          "raw": "'x'"
        },
        "value": "x"
      },
      "options": null
    }
  },
  {
    "name": "enum declaration",
    "code": "enum E { A }",
    "node": {
      "type": "TSEnumDeclaration",
      "id": {
        "type": "Identifier",
        "name": "E"
      },
      "body": {
        "type": "TSEnumBody",
        "members": [
          {
            "type": "TSEnumMember",
            "id": {
              "type": "Identifier",
              "name": "A"
            }
          }
        ]
      }
    }
  },
  {
    "name": "function type",
    "code": "type F = (x: number) => string",
    "node": {
      "type": "TSFunctionType",
      "params": [
        {
          "type": "Identifier",
          "name": "x",
          "typeAnnotation": {
            "type": "TSTypeAnnotation",
            "typeAnnotation": {
              "type": "TSNumberKeyword"
            }
          }
        }
      ],
      "returnType": {
        "type": "TSTypeAnnotation",
        "typeAnnotation": {
          "type": "TSStringKeyword"
        }
      }
    }
  },
  {
    "name": "call signature",
    "code": "type F = { (x: number): string }",
    "node": {
      "type": "TSCallSignatureDeclaration",
      "params": [
        {
          "type": "Identifier",
          "name": "x",
          "typeAnnotation": {
            "type": "TSTypeAnnotation",
            "typeAnnotation": {
              "type": "TSNumberKeyword"
            }
          }
        }
      ],
      "returnType": {
        "type": "TSTypeAnnotation",
        "typeAnnotation": {
          "type": "TSStringKeyword"
        }
      }
    }
  },
  {
    "name": "construct signature",
    "code": "type F = { new (x: number): X }",
    "node": {
      "type": "TSConstructSignatureDeclaration",
      "params": [
        {
          "type": "Identifier",
          "name": "x",
          "typeAnnotation": {
            "type": "TSTypeAnnotation",
            "typeAnnotation": {
              "type": "TSNumberKeyword"
            }
          }
        }
      ],
      "returnType": {
        "type": "TSTypeAnnotation",
        "typeAnnotation": {
          "type": "TSTypeReference",
          "typeName": {
            "type": "Identifier",
            "name": "X"
          }
        }
      }
    }
  },
  {
    "name": "generic constructor",
    "code": "let f: new <T>(x: T) => Array<T>",
    "node": {
      "type": "TSConstructorType",
      "abstract": false,
      "typeParameters": {
        "type": "TSTypeParameterDeclaration",
        "params": [
          {
            "type": "TSTypeParameter",
            "name": {
              "type": "Identifier",
              "name": "T"
            }
          }
        ]
      },
      "params": [
        {
          "type": "Identifier",
          "name": "x",
          "typeAnnotation": {
            "type": "TSTypeAnnotation",
            "typeAnnotation": {
              "type": "TSTypeReference",
              "typeName": {
                "type": "Identifier",
                "name": "T"
              }
            }
          }
        }
      ],
      "returnType": {
        "type": "TSTypeAnnotation",
        "typeAnnotation": {
          "type": "TSTypeReference",
          "typeName": {
            "type": "Identifier",
            "name": "Array"
          },
          "typeArguments": {
            "type": "TSTypeParameterInstantiation",
            "params": [
              {
                "type": "TSTypeReference",
                "typeName": {
                  "type": "Identifier",
                  "name": "T"
                }
              }
            ]
          }
        }
      }
    }
  },
  {
    "name": "generic method",
    "code": "type A = { m<T>(x: T): Array<T> }",
    "node": {
      "type": "TSMethodSignature",
      "key": {
        "type": "Identifier",
        "name": "m"
      },
      "computed": false,
      "typeParameters": {
        "type": "TSTypeParameterDeclaration",
        "params": [
          {
            "type": "TSTypeParameter",
            "name": {
              "type": "Identifier",
              "name": "T"
            }
          }
        ]
      },
      "params": [
        {
          "type": "Identifier",
          "name": "x",
          "typeAnnotation": {
            "type": "TSTypeAnnotation",
            "typeAnnotation": {
              "type": "TSTypeReference",
              "typeName": {
                "type": "Identifier",
                "name": "T"
              }
            }
          }
        }
      ],
      "returnType": {
        "type": "TSTypeAnnotation",
        "typeAnnotation": {
          "type": "TSTypeReference",
          "typeName": {
            "type": "Identifier",
            "name": "Array"
          },
          "typeArguments": {
            "type": "TSTypeParameterInstantiation",
            "params": [
              {
                "type": "TSTypeReference",
                "typeName": {
                  "type": "Identifier",
                  "name": "T"
                }
              }
            ]
          }
        }
      },
      "kind": "method"
    }
  },
  {
    "name": "generic import",
    "code": "type G = import(\"x\").Container<Result>",
    "node": {
      "type": "TSImportType",
      "source": {
        "type": "StringLiteral",
        "extra": {
          "rawValue": "x",
          "raw": "\"x\""
        },
        "value": "x"
      },
      "options": null,
      "qualifier": {
        "type": "Identifier",
        "name": "Container"
      },
      "typeArguments": {
        "type": "TSTypeParameterInstantiation",
        "params": [
          {
            "type": "TSTypeReference",
            "typeName": {
              "type": "Identifier",
              "name": "Result"
            }
          }
        ]
      }
    }
  },
  {
    "name": "generic type reference",
    "code": "type R = Foo<Bar>",
    "node": {
      "type": "TSTypeReference",
      "typeName": {
        "type": "Identifier",
        "name": "Foo"
      },
      "typeArguments": {
        "type": "TSTypeParameterInstantiation",
        "params": [
          {
            "type": "TSTypeReference",
            "typeName": {
              "type": "Identifier",
              "name": "Bar"
            }
          }
        ]
      }
    }
  },
  {
    "name": "generic instantiation",
    "code": "const f = Foo<Bar>",
    "node": {
      "type": "TSInstantiationExpression",
      "expression": {
        "type": "Identifier",
        "name": "Foo"
      },
      "typeArguments": {
        "type": "TSTypeParameterInstantiation",
        "params": [
          {
            "type": "TSTypeReference",
            "typeName": {
              "type": "Identifier",
              "name": "Bar"
            }
          }
        ]
      }
    }
  },
  {
    "name": "generic type query",
    "code": "type R = typeof Foo<Bar>",
    "node": {
      "type": "TSTypeQuery",
      "exprName": {
        "type": "Identifier",
        "name": "Foo"
      },
      "typeArguments": {
        "type": "TSTypeParameterInstantiation",
        "params": [
          {
            "type": "TSTypeReference",
            "typeName": {
              "type": "Identifier",
              "name": "Bar"
            }
          }
        ]
      }
    }
  },
  {
    "name": "generic call",
    "code": "f<Bar>()",
    "node": {
      "type": "CallExpression",
      "callee": {
        "type": "Identifier",
        "name": "f"
      },
      "arguments": [],
      "typeArguments": {
        "type": "TSTypeParameterInstantiation",
        "params": [
          {
            "type": "TSTypeReference",
            "typeName": {
              "type": "Identifier",
              "name": "Bar"
            }
          }
        ]
      }
    }
  },
  {
    "name": "generic construction",
    "code": "new Foo<Bar>()",
    "node": {
      "type": "NewExpression",
      "callee": {
        "type": "Identifier",
        "name": "Foo"
      },
      "typeArguments": {
        "type": "TSTypeParameterInstantiation",
        "params": [
          {
            "type": "TSTypeReference",
            "typeName": {
              "type": "Identifier",
              "name": "Bar"
            }
          }
        ]
      },
      "arguments": []
    }
  },
  {
    "name": "generic optional call",
    "code": "f?.<Bar>()",
    "node": {
      "type": "OptionalCallExpression",
      "callee": {
        "type": "Identifier",
        "name": "f"
      },
      "arguments": [],
      "typeArguments": {
        "type": "TSTypeParameterInstantiation",
        "params": [
          {
            "type": "TSTypeReference",
            "typeName": {
              "type": "Identifier",
              "name": "Bar"
            }
          }
        ]
      },
      "optional": true
    }
  },
  {
    "name": "generic tagged template",
    "code": "tag<Bar>`x`",
    "node": {
      "type": "TaggedTemplateExpression",
      "tag": {
        "type": "Identifier",
        "name": "tag"
      },
      "quasi": {
        "type": "TemplateLiteral",
        "expressions": [],
        "quasis": [
          {
            "type": "TemplateElement",
            "value": {
              "raw": "x",
              "cooked": "x"
            },
            "tail": true
          }
        ]
      },
      "typeArguments": {
        "type": "TSTypeParameterInstantiation",
        "params": [
          {
            "type": "TSTypeReference",
            "typeName": {
              "type": "Identifier",
              "name": "Bar"
            }
          }
        ]
      }
    }
  },
  {
    "name": "generic JSX",
    "code": "<Foo<Bar> />",
    "node": {
      "type": "JSXOpeningElement",
      "name": {
        "type": "JSXIdentifier",
        "name": "Foo"
      },
      "typeArguments": {
        "type": "TSTypeParameterInstantiation",
        "params": [
          {
            "type": "TSTypeReference",
            "typeName": {
              "type": "Identifier",
              "name": "Bar"
            }
          }
        ]
      },
      "attributes": [],
      "selfClosing": true
    }
  },
  {
    "name": "class implements",
    "code": "class A implements B.C<D> {}",
    "node": {
      "type": "TSClassImplements",
      "expression": {
        "type": "MemberExpression",
        "object": {
          "type": "Identifier",
          "name": "B"
        },
        "computed": false,
        "property": {
          "type": "Identifier",
          "name": "C"
        }
      },
      "typeArguments": {
        "type": "TSTypeParameterInstantiation",
        "params": [
          {
            "type": "TSTypeReference",
            "typeName": {
              "type": "Identifier",
              "name": "D"
            }
          }
        ]
      }
    }
  },
  {
    "name": "class heritage",
    "code": "class A<T> extends B<T> {}",
    "node": {
      "type": "ClassDeclaration",
      "id": {
        "type": "Identifier",
        "name": "A"
      },
      "typeParameters": {
        "type": "TSTypeParameterDeclaration",
        "params": [
          {
            "type": "TSTypeParameter",
            "name": {
              "type": "Identifier",
              "name": "T"
            }
          }
        ]
      },
      "superClass": {
        "type": "Identifier",
        "name": "B"
      },
      "superTypeArguments": {
        "type": "TSTypeParameterInstantiation",
        "params": [
          {
            "type": "TSTypeReference",
            "typeName": {
              "type": "Identifier",
              "name": "T"
            }
          }
        ]
      },
      "body": {
        "type": "ClassBody",
        "body": []
      }
    }
  },
  {
    "name": "interface heritage",
    "code": "interface A extends B.C<D> {}",
    "node": {
      "type": "TSInterfaceDeclaration",
      "id": {
        "type": "Identifier",
        "name": "A"
      },
      "extends": [
        {
          "type": "TSInterfaceHeritage",
          "expression": {
            "type": "MemberExpression",
            "object": {
              "type": "Identifier",
              "name": "B"
            },
            "computed": false,
            "property": {
              "type": "Identifier",
              "name": "C"
            }
          },
          "typeArguments": {
            "type": "TSTypeParameterInstantiation",
            "params": [
              {
                "type": "TSTypeReference",
                "typeName": {
                  "type": "Identifier",
                  "name": "D"
                }
              }
            ]
          }
        }
      ],
      "body": {
        "type": "TSInterfaceBody",
        "body": []
      }
    }
  },
  {
    "name": "mapped type",
    "code": "type M = { readonly [K in keyof T as `x${K}`]?: T[K] }",
    "node": {
      "type": "TSMappedType",
      "readonly": true,
      "key": {
        "type": "Identifier",
        "name": "K"
      },
      "constraint": {
        "type": "TSTypeOperator",
        "operator": "keyof",
        "typeAnnotation": {
          "type": "TSTypeReference",
          "typeName": {
            "type": "Identifier",
            "name": "T"
          }
        }
      },
      "nameType": {
        "type": "TSTemplateLiteralType",
        "types": [
          {
            "type": "TSTypeReference",
            "typeName": {
              "type": "Identifier",
              "name": "K"
            }
          }
        ],
        "quasis": [
          {
            "type": "TemplateElement",
            "value": {
              "raw": "x",
              "cooked": "x"
            },
            "tail": false
          },
          {
            "type": "TemplateElement",
            "value": {
              "raw": "",
              "cooked": ""
            },
            "tail": true
          }
        ]
      },
      "optional": true,
      "typeAnnotation": {
        "type": "TSIndexedAccessType",
        "objectType": {
          "type": "TSTypeReference",
          "typeName": {
            "type": "Identifier",
            "name": "T"
          }
        },
        "indexType": {
          "type": "TSTypeReference",
          "typeName": {
            "type": "Identifier",
            "name": "K"
          }
        }
      }
    }
  },
  {
    "name": "typeof this",
    "code": "function f(this: X) { let a: typeof this; }",
    "node": {
      "type": "TSTypeQuery",
      "exprName": {
        "type": "ThisExpression"
      }
    }
  },
  {
    "name": "typeof this member",
    "code": "function f(this: X) { let a: typeof this.b; }",
    "node": {
      "type": "TSTypeQuery",
      "exprName": {
        "type": "TSQualifiedName",
        "left": {
          "type": "ThisExpression"
        },
        "right": {
          "type": "Identifier",
          "name": "b"
        }
      }
    }
  },
  {
    "name": "import expression options",
    "code": "import(\"x.json\", { with: { type: t } })",
    "node": {
      "type": "ImportExpression",
      "source": {
        "type": "StringLiteral",
        "extra": {
          "rawValue": "x.json",
          "raw": "\"x.json\""
        },
        "value": "x.json"
      },
      "options": {
        "type": "ObjectExpression",
        "properties": [
          {
            "type": "ObjectProperty",
            "method": false,
            "key": {
              "type": "Identifier",
              "name": "with"
            },
            "computed": false,
            "shorthand": false,
            "value": {
              "type": "ObjectExpression",
              "properties": [
                {
                  "type": "ObjectProperty",
                  "method": false,
                  "key": {
                    "type": "Identifier",
                    "name": "type"
                  },
                  "computed": false,
                  "shorthand": false,
                  "value": {
                    "type": "Identifier",
                    "name": "t"
                  }
                }
              ]
            }
          }
        ]
      }
    }
  }
];

export default fixtures;
