# frozen_string_literal: true

require "test_helper"

module EmployeeStats
  class PercentilesTest < ActiveSupport::TestCase
    setup do
      Employee.delete_all
      %w[100 200 300 400 500].each_with_index do |cents, i|
        Employee.create!(
          full_name: "P#{i}",
          job_title: "Dev",
          country: "US",
          email: "p#{i}@x.com",
          salary_cents: cents.to_i
        )
      end
    end

    test "nearest_rank p50 is middle" do
      scope = Employee.where(country: "US")
      assert_equal 300, Percentiles.nearest_rank_salary_cents(scope, 0.5)
    end

    test "nearest_rank p90 picks high end" do
      scope = Employee.where(country: "US")
      assert_equal 500, Percentiles.nearest_rank_salary_cents(scope, 0.9)
    end
  end
end
