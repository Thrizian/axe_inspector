require_relative "lib/axe_inspector/version"

Gem::Specification.new do |spec|
  spec.name        = "axe_inspector"
  spec.version     = AxeInspector::VERSION
  spec.authors     = ["Thrizian"]
  spec.email       = ["danny@prophets.nl"]
  spec.summary     = "Dev-only floating widget that runs axe-core against every page and reports WCAG violations."
  spec.description = "Mounts a self-contained, shadow-DOM widget into the host Rails app's layout. Runs axe-core after every Turbo navigation and surfaces violations with locate-on-page actions. Like rack-mini-profiler, but for accessibility."
  spec.license     = "MIT"
  spec.required_ruby_version = ">= 3.1"
  spec.homepage    = "https://github.com/Thrizian/axe_inspector"

  spec.metadata = {
    "homepage_uri"          => spec.homepage,
    "source_code_uri"       => spec.homepage,
    "bug_tracker_uri"       => "#{spec.homepage}/issues",
    "changelog_uri"         => "#{spec.homepage}/blob/main/CHANGELOG.md",
    "rubygems_mfa_required" => "true"
  }

  spec.files = Dir[
    "{app,lib}/**/*",
    "MIT-LICENSE",
    "Rakefile",
    "README.md"
  ]

  spec.add_dependency "railties", ">= 7.0"

  # Build-time only: source for the bundled axe.min.js
  spec.add_development_dependency "axe-core-api"
  spec.add_development_dependency "rspec-rails"
end
