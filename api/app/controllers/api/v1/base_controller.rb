# frozen_string_literal: true

module Api
  module V1
    class BaseController < ApplicationController
      rescue_from ActiveRecord::RecordNotFound, with: :record_not_found

      private

      def record_not_found
        render json: { errors: { base: [ "Record not found" ] } }, status: :not_found
      end

      def validation_errors(record)
        record.errors.to_hash(true).transform_values { |v| Array(v) }
      end
    end
  end
end
