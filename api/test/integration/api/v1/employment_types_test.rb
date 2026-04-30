# frozen_string_literal: true

require "test_helper"

module Api
  module V1
    class EmploymentTypesTest < ActionDispatch::IntegrationTest
      setup do
        EmploymentType.delete_all
        User.delete_all
        @admin = User.create!(email: "a2@t.com", password: "secret12", password_confirmation: "secret12", role: :hr_admin)
        @ro = User.create!(email: "r2@t.com", password: "secret12", password_confirmation: "secret12", role: :hr_readonly)
      end

      test "index requires authentication" do
        get "/api/v1/employment_types"
        assert_response :unauthorized
      end

      test "readonly can list" do
        EmploymentType.create!(name: "contract")
        get "/api/v1/employment_types", headers: auth_headers(@ro)
        assert_response :success
        assert_equal 1, JSON.parse(response.body)["data"].size
      end

      test "admin create update destroy" do
        post "/api/v1/employment_types", params: { name: "temp_type" }, headers: auth_headers(@admin), as: :json
        assert_response :created
        id = JSON.parse(response.body)["data"]["id"]

        patch "/api/v1/employment_types/#{id}", params: { name: "renamed_type" }, headers: auth_headers(@admin), as: :json
        assert_response :success
        assert_equal "renamed_type", JSON.parse(response.body)["data"]["name"]

        delete "/api/v1/employment_types/#{id}", headers: auth_headers(@admin)
        assert_response :no_content
      end
    end
  end
end
