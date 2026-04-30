# frozen_string_literal: true

require "test_helper"

module Api
  module V1
    class StatsTest < ActionDispatch::IntegrationTest
      setup do
        Employee.delete_all
        User.delete_all
        @user = User.create!(
          email: "stats@test.com",
          password: "secret12",
          password_confirmation: "secret12",
          role: :hr_readonly
        )
        Employee.create!(
          full_name: "A", job_title: "Dev", country: "US", email: "s1@x.com", salary_cents: 100_00,
          joined_on: Date.new(2024, 1, 10)
        )
        Employee.create!(
          full_name: "B", job_title: "Dev", country: "US", email: "s2@x.com", salary_cents: 300_00,
          joined_on: Date.new(2024, 1, 20)
        )
      end

      test "by_country requires auth" do
        get "/api/v1/stats/by_country/us"
        assert_response :unauthorized
      end

      test "by_country returns aggregates" do
        get "/api/v1/stats/by_country/us", headers: auth_headers(@user)
        assert_response :success
        data = JSON.parse(response.body)["data"]
        assert_equal "US", data["country"]
        assert_equal 2, data["count"]
        assert_equal 100_00, data["min_salary_cents"]
        assert_equal 300_00, data["max_salary_cents"]
        assert_equal 200_00, data["avg_salary_cents"]
        assert_equal 300_00, data["p50_salary_cents"]
        assert data["p75_salary_cents"].present?
        assert data["p90_salary_cents"].present?
      end

      test "by_country empty country returns zeros" do
        get "/api/v1/stats/by_country/DE", headers: auth_headers(@user)
        assert_response :success
        data = JSON.parse(response.body)["data"]
        assert_equal 0, data["count"]
        assert_nil data["min_salary_cents"]
      end

      test "by_country invalid code" do
        get "/api/v1/stats/by_country/USA", headers: auth_headers(@user)
        assert_response :unprocessable_entity
      end

      test "by_title requires job_title" do
        get "/api/v1/stats/by_title", params: { country: "US" }, headers: auth_headers(@user)
        assert_response :unprocessable_entity
      end

      test "by_title returns averages" do
        get "/api/v1/stats/by_title",
          params: { country: "us", job_title: "Dev" },
          headers: auth_headers(@user)

        assert_response :success
        data = JSON.parse(response.body)["data"]
        assert_equal "Dev", data["job_title"]
        assert_equal 200_00, data["avg_salary_cents"]
      end

      test "joins_timeseries requires auth" do
        get "/api/v1/stats/joins_timeseries",
          params: { start_date: "2024-01-01", end_date: "2024-12-31" }
        assert_response :unauthorized
      end

      test "joins_timeseries rejects missing start_date" do
        get "/api/v1/stats/joins_timeseries",
          params: { end_date: "2024-12-31" },
          headers: auth_headers(@user)
        assert_response :unprocessable_entity
      end

      test "joins_timeseries returns monthly hires" do
        get "/api/v1/stats/joins_timeseries",
          params: { start_date: "2024-01-01", end_date: "2024-01-31" },
          headers: auth_headers(@user)

        assert_response :success
        body = JSON.parse(response.body)
        data = body["data"]
        assert_equal "month", data["granularity"]
        assert_equal "2024-01", data["points"].first["period"]
        assert_operator data["points"].first["hires"].to_i, :>=, 2
      end

      test "joins_timeseries rejects oversized range" do
        get "/api/v1/stats/joins_timeseries",
          params: { start_date: "1990-01-01", end_date: Date.current.iso8601 },
          headers: auth_headers(@user)
        assert_response :unprocessable_entity
      end
    end
  end
end
