# frozen_string_literal: true

require "test_helper"

module Api
  module V1
    class EmployeesTest < ActionDispatch::IntegrationTest
      setup do
        Employee.delete_all
      end

      test "index paginates" do
        25.times do |i|
          Employee.create!(
            full_name: "Person #{i}",
            job_title: "Role",
            country: "US",
            email: "p#{i}@x.com",
            salary_cents: 50_000_00 + i
          )
        end

        get "/api/v1/employees", params: { page: 2, per_page: 10 }
        assert_response :success
        body = JSON.parse(response.body)
        assert_equal 10, body["data"].size
        assert_equal 2, body["meta"]["page"]
        assert_equal 10, body["meta"]["per_page"]
        assert_equal 25, body["meta"]["total_count"]
      end

      test "create returns 201 and payload" do
        post "/api/v1/employees",
          params: {
            full_name: "Test User",
            job_title: "Analyst",
            country: "CA",
            email: "tu@example.com",
            salary_cents: 75_000_00
          },
          as: :json

        assert_response :created
        data = JSON.parse(response.body)["data"]
        assert_equal "Test User", data["full_name"]
        assert_equal "CA", data["country"]
      end

      test "create returns 422 with errors" do
        post "/api/v1/employees",
          params: { full_name: "", job_title: "X", country: "US", email: "bad", salary_cents: 1 },
          as: :json

        assert_response :unprocessable_entity
        errors = JSON.parse(response.body)["errors"]
        assert errors.key?("full_name")
      end

      test "show 404" do
        get "/api/v1/employees/999999"
        assert_response :not_found
      end

      test "update and destroy" do
        e = Employee.create!(
          full_name: "Orig",
          job_title: "Dev",
          country: "US",
          email: "orig@x.com",
          salary_cents: 10_00
        )

        patch "/api/v1/employees/#{e.id}",
          params: { full_name: "Updated" },
          as: :json

        assert_response :success
        assert_equal "Updated", JSON.parse(response.body)["data"]["full_name"]

        delete "/api/v1/employees/#{e.id}"
        assert_response :no_content
        assert_raises(ActiveRecord::RecordNotFound) { e.reload }
      end
    end
  end
end
