# frozen_string_literal: true

require "test_helper"

module Api
  module V1
    class HealthTest < ActionDispatch::IntegrationTest
      test "health is public and reports sqlite" do
        get "/api/v1/health"
        assert_response :success
        body = JSON.parse(response.body)
        assert_equal true, body["ok"]
        assert_equal "sqlite3", body["database"]
      end
    end
  end
end
