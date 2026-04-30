# frozen_string_literal: true

module EmployeeStats
  class ByCountry
    def initialize(country_code)
      @country = country_code.to_s.strip.upcase
    end

    def call
      scope = Employee.where(country: @country)
      count = scope.count
      return nil if count.zero?

      avg = scope.average(:salary_cents)
      min_c = scope.minimum(:salary_cents)
      max_c = scope.maximum(:salary_cents)

      {
        country: @country,
        count:,
        min_salary_cents: min_c,
        max_salary_cents: max_c,
        avg_salary_cents: avg.round,
        spread_cents: max_c - min_c,
        p50_salary_cents: Percentiles.nearest_rank_salary_cents(scope, 0.5),
        p75_salary_cents: Percentiles.nearest_rank_salary_cents(scope, 0.75),
        p90_salary_cents: Percentiles.nearest_rank_salary_cents(scope, 0.9)
      }
    end
  end
end
