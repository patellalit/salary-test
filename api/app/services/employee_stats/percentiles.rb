# frozen_string_literal: true

module EmployeeStats
  # Nearest-rank percentiles using SQLite-friendly ORDER + LIMIT/OFFSET (no Postgres percentile_cont).
  module Percentiles
    module_function

    def nearest_rank_salary_cents(scope, fraction)
      n = scope.count
      return nil if n.zero?

      idx = ((n - 1) * fraction.to_f).round
      scope.order(:salary_cents).offset(idx).limit(1).pick(:salary_cents)
    end
  end
end
