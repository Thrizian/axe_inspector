require "rails"
require "action_view"
require "axe_inspector"
require_relative "../app/helpers/axe_inspector/application_helper"

RSpec.describe AxeInspector::ApplicationHelper do
  let(:view) do
    ActionView::Base.with_empty_template_cache.with_view_paths([], {}).tap do |v|
      v.singleton_class.include(AxeInspector::ApplicationHelper)
    end
  end

  before { AxeInspector.reset_configuration! }

  describe "#axe_inspector_tag" do
    context "when disabled" do
      before { AxeInspector.configure { |c| c.enabled = -> { false } } }

      it "returns nil" do
        expect(view.axe_inspector_tag).to be_nil
      end
    end

    context "when enabled" do
      before { AxeInspector.configure { |c| c.enabled = -> { true } } }

      it "renders the root container with config JSON" do
        html = view.axe_inspector_tag.to_s
        expect(html).to include('id="axe-inspector-root"')
        expect(html).to include('data-config=')
        expect(html).to include("&quot;tags&quot;:[&quot;wcag2a&quot;,&quot;wcag2aa&quot;]")
      end

      it "marks the root as turbo-permanent so Turbo preserves it across navigations" do
        expect(view.axe_inspector_tag.to_s).to include('data-turbo-permanent="true"')
      end

      it "includes the bundled script tag" do
        html = view.axe_inspector_tag.to_s
        expect(html).to include('axe_inspector')
        expect(html).to include('<script')
        expect(html).to include('defer')
      end

      it "honors disabled_rules and position config" do
        AxeInspector.configure do |c|
          c.disabled_rules = %w[color-contrast]
          c.position       = :top_left
        end
        html = view.axe_inspector_tag.to_s
        expect(html).to include("&quot;disabledRules&quot;:[&quot;color-contrast&quot;]")
        expect(html).to include("&quot;position&quot;:&quot;top_left&quot;")
      end
    end
  end
end
