require "bundler/setup"
require "bundler/gem_tasks"

load File.expand_path("lib/tasks/axe_inspector.rake", __dir__)

begin
  require "rspec/core/rake_task"
  RSpec::Core::RakeTask.new(:spec)
  task default: :spec
rescue LoadError
  # rspec optional in non-dev environments
end
