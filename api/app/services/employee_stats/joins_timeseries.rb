# frozen_string_literal: true

module EmployeeStats
  # Monthly hire counts + average salary (of those hires), based on joined_on.
  # Filters are additive; excludes rows without joined_on.
  class JoinsTimeseries
    MAX_RANGE_DAYS = 366 * 12

    def initialize(start_date:, end_date:, country: nil, department_id: nil, employment_type_id: nil)
      @start_date = start_date
      @end_date = end_date
      @country = country&.to_s&.strip&.upcase.presence
      @department_id = department_id
      @employment_type_id = employment_type_id
    end

    def call
      rel = Employee.where.not(joined_on: nil).where(joined_on: @start_date..@end_date)
      rel = rel.where(country: @country) if @country.present?
      rel = rel.where(department_id: @department_id) if @department_id.present?
      rel = rel.where(employment_type_id: @employment_type_id) if @employment_type_id.present?

      group_sql = Arel.sql("strftime('%Y-%m', joined_on)")
      counts = rel.group(group_sql).order(group_sql).count
      avgs = rel.group(group_sql).average(:salary_cents)

      by_month = {}
      counts.each do |period_key, hire_count|
        p = period_key.to_s
        avg = avgs[period_key]
        by_month[p] = {
          period: p,
          hires: hire_count,
          avg_salary_cents: avg.present? ? avg.round.to_i : nil
        }
      end

      months = enumerate_month_periods(@start_date, @end_date)
      points = months.map { |period| by_month[period] || { period:, hires: 0, avg_salary_cents: nil } }

      {
        granularity: "month",
        start_on: @start_date.iso8601,
        end_on: @end_date.iso8601,
        filters_applied: {
          country: @country,
          department_id: @department_id,
          employment_type_id: @employment_type_id
        },
        points:
      }
    end

    private

    def enumerate_month_periods(from_day, to_day)
      periods = []
      cursor = Date.new(from_day.year, from_day.month, 1)
      last = Date.new(to_day.year, to_day.month, 1)
      while cursor <= last
        periods << cursor.strftime("%Y-%m")
        cursor = cursor.next_month
      end
      periods
    end
  end
end
