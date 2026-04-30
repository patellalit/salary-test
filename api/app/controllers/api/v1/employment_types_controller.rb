# frozen_string_literal: true

module Api
  module V1
    class EmploymentTypesController < BaseController
      before_action :require_hr_admin!, only: %i[create update destroy]
      before_action :set_employment_type, only: %i[update destroy]

      def index
        render json: { data: EmploymentType.order(:name).map(&:as_api_json) }
      end

      def create
        et = EmploymentType.new(employment_type_params)
        if et.save
          render json: { data: et.as_api_json }, status: :created
        else
          render json: { errors: validation_errors(et) }, status: :unprocessable_entity
        end
      end

      def update
        if @employment_type.update(employment_type_params)
          render json: { data: @employment_type.as_api_json }
        else
          render json: { errors: validation_errors(@employment_type) }, status: :unprocessable_entity
        end
      end

      def destroy
        @employment_type.destroy!
        head :no_content
      rescue ActiveRecord::DeleteRestrictionError, ActiveRecord::RecordNotDestroyed, ActiveRecord::InvalidForeignKey
        render json: { errors: { base: [ "Employment type is still assigned to employees" ] } }, status: :unprocessable_entity
      end

      private

      def set_employment_type
        @employment_type = EmploymentType.find(params[:id])
      end

      def employment_type_params
        params.permit(:name)
      end
    end
  end
end
