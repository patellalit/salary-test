# frozen_string_literal: true

require "test_helper"

module EmployeeStats
  class JoinsTimeseriesTest < ActiveSupport::TestCase
    setup do
      Employee.delete_all
    end

    test "fills empty months and computes averages" do
      Employee.create!(
        full_name: "A Jan", job_title: "Dev", country: "US",
        email: "a1@test.com", salary_cents: 100_000_00, joined_on: Date.new(2024, 1, 15)
      )
      Employee.create!(
        full_name: "B Jan", job_title: "Dev", country: "GB",
        email: "b1@test.com", salary_cents: 140_000_00, joined_on: Date.new(2024, 1, 28)
      )
      Employee.create!(
        full_name: "C Mar", job_title: "Dev", country: "US",
        email: "c1@test.com", salary_cents: 160_000_00, joined_on: Date.new(2024, 3, 10)
      )

      rows = JoinsTimeseries.new(
        start_date: Date.new(2024, 1, 1),
        end_date: Date.new(2024, 3, 31)
      ).call

      assert_equal "month", rows[:granularity]
      assert_equal 3, rows[:points].size
      assert_equal "2024-01", rows[:points][0][:period]
      assert_equal 2, rows[:points][0][:hires]
      assert_equal 120_000_00, rows[:points][0][:avg_salary_cents]
      assert_equal "2024-02", rows[:points][1][:period]
      assert_equal 0, rows[:points][1][:hires]
      assert_nil rows[:points][1][:avg_salary_cents]
      assert_equal "2024-03", rows[:points][2][:period]
      assert_equal 1, rows[:points][2][:hires]
      assert_equal 160_000_00, rows[:points][2][:avg_salary_cents]
    end

    test "filters by country" do
      Employee.create!(
        full_name: "US Hire", job_title: "Dev", country: "US",
        email: "u1@test.com", salary_cents: 90_000_00, joined_on: Date.new(2024, 1, 10)
      )
      Employee.create!(
        full_name: "GB Hire", job_title: "Dev", country: "GB",
        email: "g1@test.com", salary_cents: 90_000_00, joined_on: Date.new(2024, 1, 20)
      )

      rows = JoinsTimeseries.new(
        start_date: Date.new(2024, 1, 1),
        end_date: Date.new(2024, 1, 31),
        country: "US"
      ).call

      assert_equal 1, rows[:points].sum { |p| p[:hires] }
    end

    test "excludes employees without joined_on" do
      Employee.create!(
        full_name: "No date", job_title: "Dev", country: "US",
        email: "nd@test.com", salary_cents: 90_000_00, joined_on: nil
      )

      rows = JoinsTimeseries.new(
        start_date: Date.new(2024, 1, 1),
        end_date: Date.new(2024, 12, 31)
      ).call

      assert_equal 0, rows[:points].sum { |p| p[:hires] }
    end
  end
end
