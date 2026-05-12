require "axe_inspector/version"
require "axe_inspector/engine"

module AxeInspector
  class Configuration
    attr_accessor :enabled, :tags, :disabled_rules, :position

    def initialize
      @enabled        = -> { defined?(Rails) && Rails.env.development? }
      @tags           = %w[wcag2a wcag2aa]
      @disabled_rules = []
      @position       = :bottom_right
    end

    def enabled?
      enabled.call
    end
  end

  class << self
    def configuration
      @configuration ||= Configuration.new
    end
    alias config configuration

    def configure
      yield configuration
    end

    def reset_configuration!
      @configuration = Configuration.new
    end
  end
end
