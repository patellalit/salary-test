# frozen_string_literal: true

require "test_helper"

module Api
  module V1
    class SessionsTest < ActionDispatch::IntegrationTest
      setup do
        User.delete_all
        @user = User.create!(
          email: "hr@example.com",
          password: "secret12",
          password_confirmation: "secret12",
          role: :hr_admin
        )
      end

      test "create returns token" do
        post "/api/v1/session", params: { email: "hr@example.com", password: "secret12" }, as: :json
        assert_response :created
        body = JSON.parse(response.body)
        assert body["data"]["token"].present?
        assert_equal "hr@example.com", body["data"]["user"]["email"]
        assert_equal "hr_admin", body["data"]["user"]["role"]
      end

      test "create rejects bad password" do
        post "/api/v1/session", params: { email: "hr@example.com", password: "wrong" }, as: :json
        assert_response :unauthorized
      end

      test "show me requires auth" do
        get "/api/v1/session"
        assert_response :unauthorized
      end

      test "show me with bearer" do
        get "/api/v1/session", headers: auth_headers(@user)
        assert_response :success
        assert_equal "hr@example.com", JSON.parse(response.body)["data"]["email"]
      end

      test "destroy returns no content" do
        delete "/api/v1/session", headers: auth_headers(@user)
        assert_response :no_content
      end
    end
  end
end
