# frozen_string_literal: true

module EmployeeStats
  class ByTitleInCountry
    def initialize(country_code:, job_title:)
      @country = country_code.to_s.strip.upcase
      @job_title = job_title.to_s.strip
    end

    def call
      return nil if @job_title.blank?

      scope = Employee.where(country: @country, job_title: @job_title)
      count = scope.count
      return nil if count.zero?

      avg = scope.average(:salary_cents)
      {
        country: @country,
        job_title: @job_title,
        count:,
        avg_salary_cents: avg.round,
        min_salary_cents: scope.minimum(:salary_cents),
        max_salary_cents: scope.maximum(:salary_cents)
      }
    end
  end
end
