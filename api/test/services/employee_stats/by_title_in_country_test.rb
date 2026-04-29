# frozen_string_literal: true

require "test_helper"

module EmployeeStats
  class ByTitleInCountryTest < ActiveSupport::TestCase
    setup do
      Employee.delete_all
      Employee.create!(full_name: "A", job_title: "Engineer", country: "US", email: "e1@x.com", salary_cents: 90_000_00)
      Employee.create!(full_name: "B", job_title: "Engineer", country: "US", email: "e2@x.com", salary_cents: 110_000_00)
      Employee.create!(full_name: "C", job_title: "Designer", country: "US", email: "e3@x.com", salary_cents: 80_000_00)
    end

    test "returns nil when title blank" do
      assert_nil ByTitleInCountry.new(country_code: "US", job_title: "   ").call
    end

    test "returns nil when no matching rows" do
      assert_nil ByTitleInCountry.new(country_code: "US", job_title: "CEO").call
    end

    test "averages salary for title in country" do
      stats = ByTitleInCountry.new(country_code: "US", job_title: "Engineer").call
      assert_equal "US", stats[:country]
      assert_equal "Engineer", stats[:job_title]
      assert_equal 2, stats[:count]
      assert_equal 100_000_00, stats[:avg_salary_cents]
    end
  end
end
