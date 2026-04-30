# frozen_string_literal: true

require "csv"

module Api
  module V1
    class EmployeesController < BaseController
      before_action :require_hr_admin!, only: %i[create update destroy]

      def index
        scope = EmployeeSearch.call(filter_params.to_h)
        records, meta = Employee.paginated(relation: scope, page: params[:page], per_page: params[:per_page])
        render json: { data: records.map(&:as_api_json), meta: }
      end

      def export
        scope = EmployeeSearch.call(filter_params.to_h).includes(:department, :employment_type).order(:id)
        if scope.count > 50_000
          render json: { errors: { base: [ "Export limited to 50,000 rows; narrow filters." ] } }, status: :unprocessable_entity
          return
        end

        response.headers["Content-Type"] = "text/csv; charset=utf-8"
        response.headers["Content-Disposition"] = 'attachment; filename="employees.csv"'
        self.response_body = csv_enumerator(scope)
      end

      def show
        employee = Employee.find(params[:id])
        render json: { data: employee.as_api_json }
      end

      def create
        employee = Employee.new(employee_params)
        if employee.save
          render json: { data: employee.as_api_json }, status: :created
        else
          render json: { errors: validation_errors(employee) }, status: :unprocessable_entity
        end
      end

      def update
        employee = Employee.find(params[:id])
        if employee.update(employee_params)
          render json: { data: employee.as_api_json }
        else
          render json: { errors: validation_errors(employee) }, status: :unprocessable_entity
        end
      end

      def destroy
        employee = Employee.find(params[:id])
        employee.destroy!
        head :no_content
      end

      private

      def employee_params
        params.permit(
          :full_name, :job_title, :country, :email, :salary_cents,
          :department_id, :employment_type_id, :joined_on
        )
      end

      def filter_params
        params.permit(
          :country, :job_title, :department_id, :employment_type_id,
          :salary_cents_gte, :salary_cents_lte, :joined_on_after, :joined_on_before
        )
      end

      def csv_enumerator(scope)
        Enumerator.new do |yielder|
          yielder << CSV.generate_line(%w[id full_name job_title country salary_cents email department employment_type joined_on])
          scope.find_each(batch_size: 500) do |e|
            yielder << CSV.generate_line(
              [
                e.id,
                e.full_name,
                e.job_title,
                e.country,
                e.salary_cents,
                e.email,
                e.department&.name,
                e.employment_type&.name,
                e.joined_on&.iso8601
              ]
            )
          end
        end
      end
    end
  end
end
