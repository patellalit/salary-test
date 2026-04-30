# frozen_string_literal: true

module Api
  module V1
    class StatsController < BaseController
      ISO = /\A[A-Z]{2}\z/.freeze

      def by_country
        code = params[:country].to_s.strip.upcase
        unless ISO.match?(code)
          return render json: { errors: { country: [ "must be a 2-letter ISO country code" ] } }, status: :unprocessable_entity
        end

        stats = EmployeeStats::ByCountry.new(code).call
        if stats.nil?
          render json: { data: {
            country: code, count: 0, min_salary_cents: nil, max_salary_cents: nil, avg_salary_cents: nil, spread_cents: nil,
            p50_salary_cents: nil, p75_salary_cents: nil, p90_salary_cents: nil
          } }
        else
          render json: { data: stats }
        end
      end

      def by_title
        code = params[:country].to_s.strip.upcase
        title = params[:job_title].to_s

        unless ISO.match?(code)
          return render json: { errors: { country: [ "must be a 2-letter ISO country code" ] } }, status: :unprocessable_entity
        end
        if title.blank?
          return render json: { errors: { job_title: [ "can't be blank" ] } }, status: :unprocessable_entity
        end

        stats = EmployeeStats::ByTitleInCountry.new(country_code: code, job_title: title).call
        if stats.nil?
          render json: { data: { country: code, job_title: title.strip, count: 0, avg_salary_cents: nil, min_salary_cents: nil, max_salary_cents: nil } }
        else
          render json: { data: stats }
        end
      end
    end
  end
end
