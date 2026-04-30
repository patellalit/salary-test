# frozen_string_literal: true

require "test_helper"

module Api
  module V1
    class EmployeesTest < ActionDispatch::IntegrationTest
      setup do
        Employee.delete_all
        User.delete_all
        @admin = User.create!(
          email: "admin@test.com",
          password: "secret12",
          password_confirmation: "secret12",
          role: :hr_admin
        )
        @readonly = User.create!(
          email: "ro@test.com",
          password: "secret12",
          password_confirmation: "secret12",
          role: :hr_readonly
        )
      end

      test "index requires authentication" do
        get "/api/v1/employees"
        assert_response :unauthorized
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

        get "/api/v1/employees", params: { page: 2, per_page: 10 }, headers: auth_headers(@readonly)
        assert_response :success
        body = JSON.parse(response.body)
        assert_equal 10, body["data"].size
        assert_equal 2, body["meta"]["page"]
        assert_equal 10, body["meta"]["per_page"]
        assert_equal 25, body["meta"]["total_count"]
      end

      test "index filters by country" do
        Employee.create!(full_name: "US1", job_title: "Dev", country: "US", email: "u1@x.com", salary_cents: 10_00)
        Employee.create!(full_name: "GB1", job_title: "Dev", country: "GB", email: "g1@x.com", salary_cents: 10_00)

        get "/api/v1/employees", params: { country: "GB" }, headers: auth_headers(@readonly)
        assert_response :success
        body = JSON.parse(response.body)
        assert_equal 1, body["meta"]["total_count"]
        assert_equal "GB", body["data"].first["country"]
      end

      test "export csv streams rows" do
        Employee.create!(full_name: "Csv1", job_title: "Dev", country: "US", email: "csv1@x.com", salary_cents: 99_00)

        get "/api/v1/employees/export", headers: auth_headers(@readonly)
        assert_response :success
        assert_equal "text/csv", response.media_type
        assert_includes response.body, "full_name"
        assert_includes response.body, "Csv1"
      end

      test "readonly cannot create" do
        post "/api/v1/employees",
          params: {
            full_name: "Test User",
            job_title: "Analyst",
            country: "CA",
            email: "tu@example.com",
            salary_cents: 75_000_00
          },
          headers: auth_headers(@readonly),
          as: :json

        assert_response :forbidden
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
          headers: auth_headers(@admin),
          as: :json

        assert_response :created
        data = JSON.parse(response.body)["data"]
        assert_equal "Test User", data["full_name"]
        assert_equal "CA", data["country"]
      end

      test "create returns 422 with errors" do
        post "/api/v1/employees",
          params: { full_name: "", job_title: "X", country: "US", email: "bad", salary_cents: 1 },
          headers: auth_headers(@admin),
          as: :json

        assert_response :unprocessable_entity
        errors = JSON.parse(response.body)["errors"]
        assert errors.key?("full_name")
      end

      test "show 404" do
        get "/api/v1/employees/999999", headers: auth_headers(@readonly)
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
          headers: auth_headers(@admin),
          as: :json

        assert_response :success
        assert_equal "Updated", JSON.parse(response.body)["data"]["full_name"]

        delete "/api/v1/employees/#{e.id}", headers: auth_headers(@admin)
        assert_response :no_content
        assert_raises(ActiveRecord::RecordNotFound) { e.reload }
      end
    end
  end
end
