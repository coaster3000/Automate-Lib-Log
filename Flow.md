## config preload @ 7

```js
(
  [
    extend(
      {},
      state,
      {
        "flow_id": split(runtime("flowUri"),"/")[-1]
      }
    ),
    extend(
      {
        "advanced": 1,
        "global": {
          "level": 15,
          "format": "%metablock% L%level%: %message%",
          "hide_metablock": 0
        },
        "local": {
          "{split(runtime("flowUri"),"/")[-1]}": {
            "level": 10,
            "format": "%metablock% L%level%: %message%",
            "hide_metablock": 0
          }
        },
        "log_viewer.version": "",
        "log_viewer.hash": "",
        "log_viewer.update_url": "",
        "behavior.log_viewer.port": 8443,
        "behavior.remember_flows": 1,
        "behavior.timestamps": 1,
        "behavior.logging.bad_calls": "all",
        "behavior.logging.deprecation": "all",
        "behavior.api.migration": 1,
        "behavior.api.deprecated.alerts": 1,
        "behavior.api.deprecated.param_format": 1
      },
      config,
      {
        "const.note": [
      			"This section is constant and cannot be overwritten.",
      			"It is displayed as a sort of internal documentation.",
      			"....Planning....",
      			"Log Viewer Support",
      			"Log Backups",
            "Rotating Log Files",
            "Full functionality designed from web view first. (Displays a webpage instead of choice menus for all functionality)"
          ],
        "const.logging.metablock": "%timestamp% %type_char% %fiber_id%@%block_id%",
        "const.logging.metablock.eraser_expression": "(.\{19\})([DIWFU])(.*)",
        "const.logging.metablock.hidden": "\u200b\u200b\u200b\u200b\u200b\u200b\u200b\u200b\u200b\u200b\u200b\u200b\u200b\u200b\u200b\u200b\u200b\u200b\u200b%type_char%",
        "const.api.migrations": [
          "v1_beta"
        ],
        "const.api.migrations.v1_beta": {
          "param.mapping": {
            "data": [
              "block_id", "block_format",
              "fiber_uri", "flow_id",
              "level", "type",
              "message", "options",
              "key", "value", "skip"
            ],
            "callback": [
              "fiber", "flow", "label"
            ]
          },
          "param.rename": {
            "blockid": "block_id",
            "fiberuri": "fiber_uri",
            "blockid": "block_id"
          }
        },
        "const.config.folder":"Automate/lib Logger/",
        "const.config.log_viewer.file":"Viewer.html",
      	"const.apiActionMatch": "^(log|config)(?:\.(info|user|debug|warn|error|fail|get|set|load|save))?$",
        "const.actionMatch": "^([a-zA-Z0-9]+)(?:\.(.+))?",
        "config.definition.scoped_keys": [
          "level", "format", "hide_metablock"
        ],
        "config.definition": {
          "scope.format": {
            "type": "string",
            "default": "%metablock% L%level%: %message%",
            "caption": "Edit Format",
            "name": "Log Format",
            "description": "Defines the log format for log entries."
          },
        	"scope.hide_metablock": {
        	  "type":"bool",
        	  "default": 0,
        	  "caption": "[%value%] Hide Metablock",
            "caption.0": "🔴 Hide Metablock",
            "caption.1": "🟢 Hide Metablock",
            "caption.null": "⚪ Hide Metablock",
        	  "name": "Hide Metablock",
        	  "description": "Defines the toggle for hiding the metablock for flows."
        	},
        	"scope.level": {
        	  "type":"number",
        	  "default": 10,
        	  "caption": "Log Level: %value%",
        	  "name": "Log Level",
        	  "description": "Defines the log level for flows to output."
        	},
        	"behavior.remember_flows": {
        	  "type":"bool",
        	  "default": 0,
        	  "caption": "[%value%] Remember Flows",
            "caption.0": "🔴 Remember Flows",
            "caption.1": "🟢 Remember Flows",
        	  "name": "Remember Flows",
        	  "description": "Defines the behavior of the library, remembering flows as the library is used."
        	},
        	"behavior.timestamps": {
        	  "type":"bool",
        	  "default": 1,
            "caption": "[%value%] Timestamps",
            "caption.1": "🟢 Timestamps",
            "caption.0": "🔴 Timestamps",
            "name": "Timestamps",
            "description": "Defines the behavior of the library, Outputting timestamps by default when not specified in calls."
          },
          "behavior.api.migration": {
        	  "type":"bool",
        	  "default": 1,
            "caption": "[%value%] Perform Api Migrations",
            "caption.1": "🟢 Api Migrations",
            "caption.0": "🔴 Api Migrations",
            "name": "Api Migrations",
            "description": "Defines the behavior of the library, Performs api migrations when a deprecated call or format is used."
          },
          "behavior.logging.bad_calls": {
            "type": "enum",
            "default": "all",
            "caption": "Logging-BadCalls: [%value%]",
            "description": "Defines the behavior of the library, Sets what loggers get logs of bad calls when made.",
            "values": [
              "all", "local", "remote", "off"
            ]
          },
          "behavior.logging.deprecation": {
            "type": "enum",
            "default": "all",
            "caption": "Logging-Deprecation: [%value%]",
            "description": "Defines the behavior of the library, Sets what loggers get logs of during deprecated calls.",
            "values": [
              "all", "local", "remote", "off"
            ]
          }
        }
      }
    )
  ]
)
```

## API call Destructure @ 17

```js
[
  (
    contains(payload, "action", "k") ?
    concat(
      [
        payload["action"]
      ], split(payload["action"], "\\.")
    ) 
    :
    null
  ), 
  coalesce(payload["data"], {}),
  payload["callback"],
  payload["context"],
  coalesce(payload["data"]["_sacl"], 0)
]
```

## API call Destructure @ 251

```js
[
  extend(
    coalesce(data, {}),
    coalesce(payload["data"], sift(payload, migration_config["param.mapping"]["data"]))
  ),
  extend(
    coalesce(callback, {}),
    coalesce(payload["callback"], sift(payload, migration_config["param.mapping"]["callback"]))
  ),
  extend(
    coalesce(context, {}),
    coalesce(payload["context"], sift(payload, migration_config["param.mapping"]["context"]))
  ),
  concat(
    migrated_keys,
    keys(sift(payload, migration_config["param.mapping"]["data"])),
    keys(sift(payload, migration_config["param.mapping"]["callback"])),
    keys(sift(payload, migration_config["param.mapping"]["context"]))
  )
]
```

## Migration Logger @ 258

```js
{
  "data": {
    "fiber_uri": runtime("fiberUri"),
    "type": (#conflicted_keys>0)?"warn":"debug",
    "block_id": 258,
    "skip": (#migrated_keys+#renamed_keys+#conflicted_keys)<1,
    "level": (#conflicted_keys>0)?5:20,
    "message": (#conflicted_keys>0)?"API Call Migrated\nConflicting Keys Encountered During Renames: '{conflicted_keys;join;', '}'\nRenames: '{renamed_keys;join;', '}'\nMapped: '{migrated_keys;join;', '}'":"API Call Migrated\nRenames: '{renamed_keys;join;', '}'\nMapped: '{migrated_keys;join;', '}'"
  }
}
```

## Effective Config and Flow ID @ 53

```js
([
  contains(data, "flow_id", "k") ? 
    data["flow_id"] : 
    split(data["fiber_uri"], "/")[-3],
  (
    contains(config, "local", "k") && 
    contains(
      config["local"], 
      (contains(data, "flow_id", "k") ? data["flow_id"] : split(data["fiber_uri"], "/")[-3]), 
      "k"
    )
  ) ? 
    extend(
      config["global"], 
      config["local"][(contains(data, "flow_id", "k") ? data["flow_id"] : split(data["fiber_uri"], "/")[-3])]
    ) : 
    config["global"],
  (
    contains(config, "local", "k") && 
    contains(
      config["local"], 
      (contains(data, "flow_id", "k") ? data["flow_id"] : split(data["fiber_uri"], "/")[-3]), 
      "k"
    )
  ),
  data["options"],
  Now,
  split(data["fiber_uri"], "/")[-1]
])
```

```js
(
  [
    contains(data, "flow_id", "k") ?
      data["flow_id"] :
      split(data["fiber_uri"], "/")[-3],
    (
      contains(config, "local", "k") &&
      contains(config["local"], flowID, "k")
    ) ?
        extend(config["global"], config["local"][flowID]):
        config["global"], 
    (
      contains(config, "local", "k") &&
      contains(
        config["local"],
        (
          contains(data, "flow_id", "k") ?
          data["flow_id"] :
          split(data["fiber_uri"], "/")[-3]
        ),
        "k"
      
      )
    ),
    data["options"],
    Now
  ]
)
```

## Required Params @ 82

```js
(
  action[1]="config"?
  (
    concat(
      ["fiber_uri"],
      action[2]="get"?
      [
        "key"
      ]:(
        action[2]="set"?
        [
          "key", "value"
        ]:(
          action[2]="copy_defaults"?
          [
            "flow_id"
          ]:(
            action[2]="save"||action[2]="load"?
            [
              "file_uri"
            ]:[]
          )
        )
      )
    )
  ):(
    []
  )
)
```

## Complicated Set Var @ 102

```js
extend(
  config,
  (
    data["scope"]!="root"?
    {
      data["scope"] : extend(
        coalesce(config[data["scope"]],{}),
        (data["scope"]="local")?
          extend(
            coalesce(config["local"][data["flow_id"]],(config["global"])),
            {
              data["key"]: data["value"]
            }
          ):{
            data["key"]: data["value"]
          }
      )
    }:{
      data["key"]: data["value"]
    }
  )
)
```

## Scoped Config Loop @ 215

```js
(
  extend(sub_menu, {
    "t": extend(sub_menu["t"], {
      key: (
        contains(config["config.definition"]["scope.{key}"], "caption.{coalesce((config["config.definition"]["scope.{key}"]["type"]="bool"&&local_config[key]>1)?1:(local_config[key]), "null")}","k")?
        replaceAll(config["config.definition"]["scope.{key}"]["caption.{coalesce((config["config.definition"]["scope.{key}"]["type"]="bool"&&local_config[key]>1)?1:(local_config[key]), "null")}"], "%value%", local_config[key]):
        replaceAll(config["config.definition"]["scope.{key}"]["caption"], "%value%", local_config[key])
      )
    }),
    "d": extend(sub_menu["d"], {
      key: local_config[key]
    })
  })
)
```

## Menus [Main, Debug] @ 152

```js
(
  action[2]="main"? {
    "title": "Main Menu",
    "t": extend(
      (
        !!config["advanced"]?
          {"debug": "Debug"}:
          {}
      ),
      {
        "about": "About",
        "view": "View Logs",
        "config": "Configure Library",
        "[exit]": "Exit"
      }
    ),
    "d": {
      "debug": "Test commands for library",
      "config": "Edit various settings for library including log levels."
    },
    "def": "[exit]",
    "sac": {
      "view": {
        "action": "ui.config.view_logs",
        "data": {"fiber_uri": runtime("fiberUri")},
        "context": context
      },
      "config": {
        "action": "ui.config",
        "data": {"fiber_uri": runtime("fiberUri")},
        "context": context
      },
      "debug": {
        "action": "ui.debug",
        "data": {"fiber_uri": runtime("fiberUri")},
        "context": context
      }
    }
  } : (
    action[2]="debug"&&#action=3? {
      "title": "Debug Menu",
      "t": {
        "log.*": "Test All",
        "log.customized": "Customized Log Call",
        "log.levels": "Test Levels",
        "log.options": "Test Options",
        "log.multi_line": "Test multiple line messages.",
        "log.types": "Test Types.",
        "log.deprecated": "Test Deprecated Calls",
        "[exit]": "Go Back"
      },
      "d": {
        "log.*": "Tests all functionality.",
        "log.customized": "Customize a log call and submit it.",
        "log.levels": "Sends multiple calls at different levels",
        "log.options": "Sends multiple calls toggling various format options.",
        "log.multi_line": "Sends multiple lines in a single call.",
        "log.types": "Tests different log types."
      },
      "sac": {
        "log.levels": [
          {
            "action": "log",
            "data": {
              "fiber_uri": runtime("fiberUri"),
              "type": "Info",
              "block_id": 0,
              "level": 1,
              "message": "[1 / 4] Debug Test log levels."
            }
          }, 
          {
            "action": "log",
            "data": {
              "fiber_uri": runtime("fiberUri"),
              "type": "Info",
              "block_id": 0,
              "level": 5,
              "message": "[2 / 4] Debug Test log levels."
            }
          },
          {
            "action": "log",
            "data": {
              "fiber_uri": runtime("fiberUri"),
              "type": "Info",
              "block_id": 0,
              "level": 10,
              "message": "[3 / 4] Debug Test log levels."
            }
          },
          {
            "action": "log",
            "data": {
              "fiber_uri": runtime("fiberUri"),
              "type": "Info",
              "block_id": 0,
              "level": 15,
              "message": "[4 / 4] Debug Test log levels."
            }
          }
        ],
        "log.options": [
          {
            "action": "log",
            "data": {
              "fiber_uri": runtime("fiberUri"),
              "type": "Info",
              "block_id": 0,
              "level": 1,
              "options": {
                "hide.meta": 1
              },
              "message": "Debug Test formats: [hide.meta]"
            }
          },
          {
            "action": "log",
            "data": {
              "fiber_uri": runtime("fiberUri"),
              "type": "Info",
              "block_id": 0,
              "level": 1,
              "options": {
                "hide.fiber": 1
              },
              "message": "Debug Test formats: [hide.fiber]"
            }
          },
          {
            "action": "log",
            "data": {
              "fiber_uri": runtime("fiberUri"),
              "type": "Info",
              "block_id": 0,
              "level": 1,
              "options": {
                "hide.timestamp": 1
              },
              "message": "Debug Test formats: [hide.timestamp]"
            }
          },
          {
            "action": "log",
            "data": {
              "fiber_uri": runtime("fiberUri"),
              "type": "Info",
              "block_id": 0,
              "level": 1,
              "options": {
                
              },
              "message": "Debug Test formats: []"
            }
          }
        ],
        "log.multi_line": [{
            "action": "log",
            "data": {
              "fiber_uri": runtime("fiberUri"),
              "type": "Info",
              "block_id": 0,
              "level": 1,
              "message": "Debug Test multiple lines. [L1]\nDebug Test multiple lines. [L2]\nDebug Test multiple lines. [L3]\nDebug Test multiple lines. [L4]"
            }
        }],
        "log.types": [
          {
            "action": "log",
            "data": {
              "fiber_uri": runtime("fiberUri"),
              "type": "Debug",
              "block_id": 0,
              "level": 1,
              "message": "Debug Test Types: debug"
            }
          },
          {
            "action": "log",
            "data": {
              "fiber_uri": runtime("fiberUri"),
              "type": "Info",
              "block_id": 0,
              "level": 1,
              "message": "Debug Test Types: info"
            }
          },
          {
            "action": "log",
            "data": {
              "fiber_uri": runtime("fiberUri"),
              "type": "Warn",
              "block_id": 0,
              "level": 1,
              "message": "Debug Test Types: warn"
            }
          },
          {
            "action": "log",
            "data": {
              "fiber_uri": runtime("fiberUri"),
              "type": "Error",
              "block_id": 0,
              "level": 1,
              "message": "Debug Test Types: error"
            }
          },
          {
            "action": "log",
            "data": {
              "fiber_uri": runtime("fiberUri"),
              "type": "Fail",
              "block_id": 0,
              "level": 1,
              "message": "Debug Test Types: fail"
            }
          },
          {
            "action": "log",
            "data": {
              "fiber_uri": runtime("fiberUri"),
              "type": "User",
              "block_id": 0,
              "level": 1,
              "message": "Debug Test Types: user"
            }
          }
        ],
        "log.deprecated": [
          {
            "action": "log",
            "block_id": 0,
            "type": "info",
            "fiber_uri": runtime("fiberUri"),
            "message": "Test Data Mapping",
            "level": 1
          },
          {
            "action": "log",
            "data": {
              "fiber_uri": runtime("fiberUri"),
              "blockid": 0,
              "type":"info",
              "level": 1,
              "message": "Param Rename Test."
            }
          }
        ]
      }
    } : ( 
      null 
    )
  )
)
```

## Menus [Main, Debug] Step @ 158

```js
extend(
  menu,
  (
    action[2] = "debug" && #action = 3 ?
      {
        "sac": extend(
          menu["sac"],
          {
            "log.*": concat(
              menu["sac"]["log.levels"],
              menu["sac"]["log.options"],
              menu["sac"]["log.multi_line"],
              menu["sac"]["log.types"],
              menu["sac"]["log.deprecated"]
            )
          }
        )
      } : {}
  )
)
```

## Menus [Config] @ 182

```js
(
  {
    "title": "Lib Logger: Config Menu",
    "t": {
      "levels": "Edit Levels",
      "global": "Global Loggers",
      "local": "Local Loggers",
      "log_viewer": "Log Viewer",
      "behavior": "Behavior",
      "[back]": "[Back]"
    }, 
    "d": {
      "levels": "Opens all log levels for all apps including global settings",
      "global": "Edit Global Log Settings",
      "local": "Lists all local loggers to edit settings.",
      "log_viewer": "Opens and edits log view settings.\nUpdate url, version info and its hash.",
      "behavior": "Lists all behavior settings."
    },
    "def": "[back]",
    "sac": {
      "levels": {
        "action": "ui.config.levels",
        "data": {
          "fiber_uri": runtime("fiberUri")
        }
      },
      "global": {
        "action": "ui.config.global",
        "data": {
          "fiber_uri": runtime("fiberUri")
          
        }
      },
      "local": {
        "action": "ui.config.local",
        "data": {
          "fiber_uri": runtime("fiberUri")
        }
      },
      "log_viewer": {
        "action": "ui.config.log_viewer",
        "data": {
          "fiber_uri": runtime("fiberUri")
        }
      },
      "behavior": {
        "action": "ui.config.behavior",
        "data": {
          "fiber_uri": runtime("fiberUri")
        }
      }
    }
  }
)
```

## Config Local Data Loop @ 182

```js
(
  {
    "keys": concat(local_data["keys"], [local_key]),
    "titles.config": concat(local_data["titles.config"], ["[{local_key}] {flows[local_key]["title"]}"]),
    "titles.levels": concat(local_data["titles.levels"], ["[{local_key}] {flows[local_key]["title"]}"]),
    "descriptions.levels": concat(local_data["descriptions.levels"], ["Level: {coalesce(local_entry["level"], "[Global:{config["global"]["level"]}]")}"]),
    "titles.view": concat(local_data["titles.view"], ["[{local_key}] {flows[local_key]["title"]}"]),
    "descriptions.view": concat(local_data["descriptions.view"], ["{flows[local_key]["logs"]["file_size"]}"]),
    "levels": concat(local_data["levels"], [local_entry["level"]]),
    "config": concat(local_data["config"], [local_entry]),
    "logs": concat(local_data["logs"], [flow["logs"]])
  }
)
```

## Config Local Data Menu @ 191

```js
(
  action[3] = "levels"?
  {
    "title": "Config Log Levels",
    "t": extend(
      {
        "[save]": "[Save]"
      }, 
      associate(local_data["keys"], local_data["titles.levels"])
    ),
    "d": associate(local_data["keys"], local_data["descriptions.levels"]),
    "levels": associate(local_data["keys"], local_data["levels"]),
    "def": "[exit]"
  } : (
    action[3] = "local"?
    {
      "title": "Config Local Logs",
      "t": extend(
        {
          "[save]": "[Save]"
        }, 
        associate(local_data["keys"], local_data["titles.config"])
      ),
      "d": {},
      "def": "[exit]"
    } : (
       (
        action[3]= "behavior"?
        {
          "title": "Config Log Bahavior",
          "t": {
            "[save]": "[Save]",
            "behavior.remember_flows": config["config.definition"]["behavior.remember_flows"]["caption.{!!config["behavior.remember_flows"]}"],
            "behavior.timestamps": config["config.definition"]["behavior.timestamps"]["caption.{!!config["behavior.timestamps"]}"],
            "behavior.api.migration": config["config.definition"]["behavior.api.migration"]["caption.{!!config["behavior.api.migration"]}"],
            "behavior.logging.bad_calls": replaceAll(config["config.definition"]["behavior.logging.bad_calls"]["caption"], "%value%", config["behavior.logging.bad_calls"]),
            "behavior.logging.deprecation": replaceAll(config["config.definition"]["behavior.logging.deprecation"]["caption"], "%value%", config["behavior.logging.deprecation"])
          },
          "d": {
            "behavior.remember_flows": config["config.definition"]["behavior.remember_flows"]["description"],
            "behavior.timestamps": config["config.definition"]["behavior.timestamps"]["description"],
            "behavior.api.migration": config["config.definition"]["behavior.api.migration"]["description"],
            "behavior.logging.bad_calls": config["config.definition"]["behavior.logging.bad_calls"]["description"],
            "behavior.logging.deprecation": config["config.definition"]["behavior.logging.deprecation"]["description"]
          },
          "def": "[exit]",
          "sac": {
            "behavior.remember_flows": {
              "action": "config.set",
              "data": {
                "scope": "root",
                "fiber_uri": runtime("fiberUri"),
                "key": "behavior.remember_flows",
                "value": !config["behavior.remember_flows"]
              }
            },
            "behavior.timestamps": {
              "action": "config.set",
              "data": {
                "scope": "root",
                "fiber_uri": runtime("fiberUri"),
                "key": "behavior.timestamps",
                "value": !config["behavior.timestamps"]
              }
            },
            "behavior.api.migration": {
              "action": "config.set",
              "data": {
                "scope": "root",
                "fiber_uri": runtime("fiberUri"),
                "key": "behavior.api.migration",
                "value": !config["behavior.api.migration"]
              }
            },
            "behavior.api.deprecated.alerts": {
              "action": "config.set",
              "data": {
                "scope": "root",
                "fiber_uri": runtime("fiberUri"),
                "key": "behavior.api.deprecated.alerts",
                "value": !config["behavior.api.deprecated.alerts"]
              }
            },
            "behavior.api.deprecated.param_format": {
              "action": "config.set",
              "data": {
                "scope": "root",
                "fiber_uri": runtime("fiberUri"),
                "key": "behavior.api.deprecated.param_format",
                "value": !config["behavior.api.deprecated.param_format"]
              }
            },
            "behavior.logging.bad_calls": {
              "action": "config.set",
              "data": {
                "scope": "root",
                "fiber_uri": runtime("fiberUri"),
                "key": "behavior.logging.bad_calls",
                "value": (
                  config["config.definition"]["behavior.logging.bad_calls"]["values"][
                    (
                      indexOf(config["config.definition"]["behavior.logging.bad_calls"]["values"], config["behavior.logging.bad_calls"])+1<#config["config.definition"]["behavior.logging.bad_calls"]["values"]?
                      indexOf(config["config.definition"]["behavior.logging.bad_calls"]["values"], config["behavior.logging.bad_calls"])+1
                      :
                      0
                    )
                  ]
                )
              }
            },
            "behavior.logging.deprecation": {
              "action": "config.set",
              "data": {
                "scope": "root",
                "fiber_uri": runtime("fiberUri"),
                "key": "behavior.logging.deprecation",
                "value": (
                  config["config.definition"]["behavior.logging.deprecation"]["values"][
                    (
                      indexOf(config["config.definition"]["behavior.logging.deprecation"]["values"], config["behavior.logging.deprecation"])+1<#config["config.definition"]["behavior.logging.deprecation"]["values"]?
                      indexOf(config["config.definition"]["behavior.logging.deprecation"]["values"], config["behavior.logging.deprecation"])+1
                      :
                      0
                    )
                  ]
                )
              }
            }
          }
        } : (
          action[3]= "view_logs"? {
            "t": associate(local_data["keys"], local_data["titles.view"]),
            "d": associate(local_data["keys"], local_data["descriptions.view"])
          } : {
            "title": "Log Library Config",
            "t": {
              "levels": "Log Levels",
              "local": "Local Settings",
              "global": "Global Settings",
              "behavior": "Library Behavior",
              "backup.save": "Save Backup",
              "backup.load": "Load Backup"
            },
            "d": {
              "levels": "Edit Log Levels",
              "local": "Edit Flow Specific Settings",
              "global": "Edit Global Settings (Flow Defaults)",
              "behavior": "Edit Library Behavior",
              "backup.save": "Save to File",
              "backup.load": "Load from File"
            },
            "sac": {
              "levels": {
                "action": "ui.config.levels",
                "data": {"fiber_uri": runtime("fiberUri")}
              },
              "local": {
                "action": "ui.config.local",
                "data": {"fiber_uri": runtime("fiberUri")}
              },
              "global": {
                "action": "ui.config.global",
                "data": {"fiber_uri": runtime("fiberUri")}
              },
              "behavior": {
                "action": "ui.config.behavior",
                "data": {"fiber_uri": runtime("fiberUri")}
              }
            },
            "def": "[exit]"
          }
        )
      )
    )
  )
)
```

## View Log Menu @ 306

```js
(
  {
    
  }
)
```

## Metablock Definition  @ 66

```js
[
  split(data["message"], "\n"),
  (
    replaceAll(
      replaceAll(
        replaceAll(
          replaceAll(
            replaceAll(
              (
                coalesce(
                  coalesce(
                    data["options"],
                    {}
                  )["hide.meta"],
                  effective_config["hide_metablock"]
                ) ? 
                  config["const.logging.metablock.hidden"] 
                  : 
                  config["const.logging.metablock"]
              ), 
              "%block_id%", 
              numberFormat(
                data["block_id"],
                coalesce(
                  effective_config["block_format"],
                  "000"
                )
              )
            ), 
            "%fiber_id%", 
            fiberID
          ),
          "%timestamp%", 
          dateFormat(
            timestamp, 
            "MM-dd HH:mm:ss.SSS"
          )
        ), 
        "%type_char%", 
        upperCase(lType)
      ), 
      "%type%", 
      full_type
    )
  )
]
```

## Content 1 @ 65

```js
(
  replaceAll(
    replaceAll(
      replaceAll(
        coalesce(
          coalesce(
            data["options"],
            {}
          )["format"],
          effective_config["format"]
        ),
        "%metablock%",
        metablock
      ),
      "%message%",
      message
    ),
    "%level%",
    numberFormat(data["level"],"00")
  )
)
```

## Content 2  @ 67

```js
(
  replaceAll(
    replaceAll(
      replaceAll(
        coalesce(
          coalesce(
            data["options"],
            {}
          )["format.alt"],
          effective_config["format.alt"],
          coalesce(
            data["options"],
            {}
          )["format"],
          effective_config["format"]
        ),
        "%metablock%",
        metablock
      ),
      "%message%",
      message
    ),
    "%level%",
    numberFormat(data["level"],"00")
  )
)
```

## Required  Params Log Call @ 46

```js
(
  action[1]="log"?
    [
      "fiber_uri", "type",
      "level", "message",
      "block_id"
    ]
  :
    ["fiber_uri"]
)
```
