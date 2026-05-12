require "json"

module AxeInspector
  module ApplicationHelper
    def axe_inspector_tag
      return nil unless AxeInspector.config.enabled?

      config_json = {
        tags:           AxeInspector.config.tags,
        disabledRules:  AxeInspector.config.disabled_rules,
        position:       AxeInspector.config.position.to_s
      }.to_json

      root = tag.div("",
                     id: "axe-inspector-root",
                     data: { config: config_json, "turbo-permanent" => true })
      script = javascript_include_tag("axe_inspector", defer: true)
      safe_join([root, script])
    end
  end
end
