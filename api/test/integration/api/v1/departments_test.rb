# frozen_string_literal: true

require "test_helper"

module Api
  module V1
    class DepartmentsTest < ActionDispatch::IntegrationTest
      setup do
        Department.delete_all
        User.delete_all
        @admin = User.create!(email: "a@t.com", password: "secret12", password_confirmation: "secret12", role: :hr_admin)
        @ro = User.create!(email: "r@t.com", password: "secret12", password_confirmation: "secret12", role: :hr_readonly)
      end

      test "index is authenticated" do
        get "/api/v1/departments"
        assert_response :unauthorized
      end

      test "readonly can list" do
        Department.create!(name: "QA")
        get "/api/v1/departments", headers: auth_headers(@ro)
        assert_response :success
        assert_equal 1, JSON.parse(response.body)["data"].size
      end

      test "admin create update destroy" do
        post "/api/v1/departments", params: { name: "NewDept" }, headers: auth_headers(@admin), as: :json
        assert_response :created
        id = JSON.parse(response.body)["data"]["id"]

        patch "/api/v1/departments/#{id}", params: { name: "Renamed" }, headers: auth_headers(@admin), as: :json
        assert_response :success
        assert_equal "Renamed", JSON.parse(response.body)["data"]["name"]

        delete "/api/v1/departments/#{id}", headers: auth_headers(@admin)
        assert_response :no_content
      end

      test "readonly cannot create" do
        post "/api/v1/departments", params: { name: "X" }, headers: auth_headers(@ro), as: :json
        assert_response :forbidden
      end
    end
  end
end
