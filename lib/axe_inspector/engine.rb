require "rails/engine"

module AxeInspector
  class Engine < ::Rails::Engine
    isolate_namespace AxeInspector

    config.to_prepare do
      ActiveSupport.on_load(:action_view) do
        include AxeInspector::ApplicationHelper
      end
    end

    rake_tasks do
      load File.expand_path("../tasks/axe_inspector.rake", __dir__)
    end
  end
end
