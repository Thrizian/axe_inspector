# axe_inspector

Dev-only floating widget that runs [axe-core](https://github.com/dequelabs/axe-core) against every page in your Rails app and surfaces WCAG violations inline. Like `rack-mini-profiler`, but for accessibility.

- One pill, bottom-right of your dev browser. Count + colored dot for worst-impact level.
- Click to expand: violations grouped by rule, each with affected selectors and a **Locate** button that scrolls-and-outlines the offending element.
- Re-runs on `turbo:load` / `turbo:frame-load` / `turbo:render`.
- Self-contained shadow DOM — no CSS conflicts with your app.
- Vanilla JS, no Stimulus required.
- Returns `nil` outside development. Zero production overhead.

## Install

```ruby
# Gemfile
group :development do
  gem "axe_inspector"
end
```

```erb
<%# app/views/layouts/application.html.erb, before </body> %>
<%= axe_inspector_tag %>
```

```haml
-# HAML
= axe_inspector_tag
```

That's it. Visit any page in development.

## Configure (optional)

```ruby
# config/initializers/axe_inspector.rb
AxeInspector.configure do |c|
  c.enabled        = -> { Rails.env.development? || Rails.env.staging? }
  c.tags           = %w[wcag2a wcag2aa wcag21aa]
  c.disabled_rules = %w[color-contrast]   # rules you want to suppress
  c.position       = :bottom_right        # :bottom_left, :top_right, :top_left
end
```

## Building the JS bundle

The committed `app/assets/builds/axe_inspector.js` is a concatenation of upstream `axe.min.js` and the widget source. Regenerate when bumping axe-core:

```bash
bundle exec rake axe_inspector:build
```

## Why no Stimulus?

The widget is a single self-bootstrapping vanilla JS file mounted into a shadow DOM. This means host apps don't need to add anything to their `controllers/index.js` — the gem is genuinely drop-in.

## Out of scope

- Production telemetry / Sentry integration. Different problem with different tradeoffs (bundle size, sampling, privacy). See the project notes if interested.
- `passes` / `incomplete` reporting. Violations only.
- Auto-fixing the DOM. Reporting only.

## License

MIT.
