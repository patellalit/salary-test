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

      # Monthly hires & avg salary of hires — query: start_date, end_date (ISO), optional filters.
      def joins_timeseries
        start_d = parse_date_param!(:start_date)
        return if start_d == false

        end_d = parse_date_param!(:end_date)
        return if end_d == false

        if end_d < start_d
          return render json: { errors: { base: [ "end_date must be on or after start_date" ] } }, status: :unprocessable_entity
        end

        if (end_d - start_d).to_i > EmployeeStats::JoinsTimeseries::MAX_RANGE_DAYS
          return render json: { errors: { base: [ "date range exceeds maximum (#{EmployeeStats::JoinsTimeseries::MAX_RANGE_DAYS} days)" ] } }, status: :unprocessable_entity
        end

        raw_country = params[:country].to_s.strip.upcase
        country_filter = raw_country.present? ? raw_country : nil

        unless country_filter.nil? || ISO.match?(country_filter)
          return render json: { errors: { country: [ "must be a 2-letter ISO country code" ] } }, status: :unprocessable_entity
        end

        dept_id_result = optional_fk!(:department_id, Department)
        return if dept_id_result == false

        et_id_result = optional_fk!(:employment_type_id, EmploymentType)
        return if et_id_result == false

        data = EmployeeStats::JoinsTimeseries.new(
          start_date: start_d,
          end_date: end_d,
          country: country_filter,
          department_id: dept_id_result,
          employment_type_id: et_id_result
        ).call

        render json: { data: }
      end

      private

      # Returns parsed Date or false after rendering validation error when missing/invalid.
      def parse_date_param!(sym)
        raw = params[sym].to_s.strip
        if raw.blank?
          render json: { errors: { sym => [ "can't be blank" ] } }, status: :unprocessable_entity
          return false
        end

        Date.iso8601(raw)
      rescue ArgumentError
        render json: { errors: { sym => [ "must be a valid ISO 8601 date (YYYY-MM-DD)" ] } }, status: :unprocessable_entity
        false
      end

      # Returns integer id or nil when blank; renders 422 when invalid/nonexistent FK.
      def optional_fk!(param_key, klass)
        raw = params[param_key].to_s.strip
        return nil if raw.blank?

        id = Integer(raw)
        if id < 1
          render json: { errors: { param_key => [ "must be positive" ] } }, status: :unprocessable_entity
          return false
        end

        klass.find(id)
        id
      rescue ArgumentError
        render json: { errors: { param_key => [ "must be an integer id" ] } }, status: :unprocessable_entity
        false
      rescue ActiveRecord::RecordNotFound
        render json: { errors: { param_key => [ "does not refer to an existing record" ] } }, status: :unprocessable_entity
        false
      end
    end
  end
end
