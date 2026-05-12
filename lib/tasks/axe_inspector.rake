namespace :axe_inspector do
  desc "Build the bundled axe_inspector.js asset (axe.min.js + widget source)"
  task :build do
    require "axe_inspector/version"

    engine_root = File.expand_path("../..", __dir__)
    widget_src  = File.read(File.join(engine_root, "src/widget.js"))

    axe_spec = Gem.loaded_specs["axe-core-api"] || begin
      require "bundler"
      Bundler.load.specs.find { |s| s.name == "axe-core-api" }
    end
    raise "axe-core-api gem not available — add it as a development dependency" unless axe_spec

    axe_path = File.join(axe_spec.full_gem_path, "node_modules/axe-core/axe.min.js")
    raise "axe.min.js not found at #{axe_path}" unless File.exist?(axe_path)
    axe_js = File.read(axe_path)

    output_dir = File.join(engine_root, "app/assets/builds")
    FileUtils.mkdir_p(output_dir)
    output    = File.join(output_dir, "axe_inspector.js")

    header = "/* axe_inspector v#{AxeInspector::VERSION} — bundled axe-core + widget. Do not edit; regenerate via `rake axe_inspector:build`. */\n"
    File.write(output, header + axe_js + "\n;\n" + widget_src)

    size_kb = (File.size(output) / 1024.0).round(1)
    puts "Built #{output} (#{size_kb} KB)"
  end
end
