# frozen_string_literal: true

module Api
  module V1
    class EmployeesController < BaseController
      def index
        records, meta = Employee.paginated(page: params[:page], per_page: params[:per_page])
        render json: { data: records.map(&:as_api_json), meta: }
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
        params.permit(:full_name, :job_title, :country, :email, :salary_cents, :department, :employment_type, :joined_on)
      end
    end
  end
end
