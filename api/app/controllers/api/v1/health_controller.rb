# frozen_string_literal: true

module Api
  module V1
    class HealthController < ApplicationController
      def show
        ActiveRecord::Base.connection.execute("SELECT 1")
        render json: {
          ok: true,
          db: "connected",
          database: "sqlite3",
          time: Time.current.iso8601(3),
          rails_env: Rails.env
        }
      rescue StandardError => e
        render json: {
          ok: false,
          db: "error",
          error_class: e.class.name
        }, status: :service_unavailable
      end
    end
  end
end
