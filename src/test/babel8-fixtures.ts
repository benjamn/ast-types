// Parsed with @babel/parser 8.1.2; only source locations were omitted.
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
  }
];

export default fixtures;
