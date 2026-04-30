# frozen_string_literal: true

require "test_helper"

class OpenapiTest < ActionDispatch::IntegrationTest
  test "serves openapi document" do
    get "/openapi.yaml"
    assert_response :success
    assert_match(/yaml|openapi/, response.content_type)
    assert_includes response.body, "openapi:"
  end
end
