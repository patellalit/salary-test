# frozen_string_literal: true

require "test_helper"

module EmployeeStats
  class ByCountryTest < ActiveSupport::TestCase
    setup do
      Employee.delete_all
      Employee.create!(full_name: "A", job_title: "Dev", country: "US", email: "a1@x.com", salary_cents: 100_00)
      Employee.create!(full_name: "B", job_title: "Dev", country: "US", email: "a2@x.com", salary_cents: 200_00)
      Employee.create!(full_name: "C", job_title: "Dev", country: "IN", email: "a3@x.com", salary_cents: 300_00)
    end

    test "returns nil when no rows for country" do
      assert_nil ByCountry.new("DE").call
    end

    test "aggregates salaries for country" do
      stats = ByCountry.new("US").call
      assert_equal "US", stats[:country]
      assert_equal 2, stats[:count]
      assert_equal 100_00, stats[:min_salary_cents]
      assert_equal 200_00, stats[:max_salary_cents]
      assert_equal 150_00, stats[:avg_salary_cents]
      assert_equal 100_00, stats[:spread_cents]
      assert_equal 200_00, stats[:p50_salary_cents]
      assert stats[:p75_salary_cents].present?
      assert stats[:p90_salary_cents].present?
    end
  end
end
