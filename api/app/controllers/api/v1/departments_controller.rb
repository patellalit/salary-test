# frozen_string_literal: true

module Api
  module V1
    class DepartmentsController < BaseController
      before_action :require_hr_admin!, only: %i[create update destroy]
      before_action :set_department, only: %i[update destroy]

      def index
        render json: { data: Department.order(:name).map(&:as_api_json) }
      end

      def create
        d = Department.new(department_params)
        if d.save
          render json: { data: d.as_api_json }, status: :created
        else
          render json: { errors: validation_errors(d) }, status: :unprocessable_entity
        end
      end

      def update
        if @department.update(department_params)
          render json: { data: @department.as_api_json }
        else
          render json: { errors: validation_errors(@department) }, status: :unprocessable_entity
        end
      end

      def destroy
        @department.destroy!
        head :no_content
      rescue ActiveRecord::DeleteRestrictionError, ActiveRecord::RecordNotDestroyed, ActiveRecord::InvalidForeignKey
        render json: { errors: { base: [ "Department is still assigned to employees" ] } }, status: :unprocessable_entity
      end

      private

      def set_department
        @department = Department.find(params[:id])
      end

      def department_params
        params.permit(:name)
      end
    end
  end
end
