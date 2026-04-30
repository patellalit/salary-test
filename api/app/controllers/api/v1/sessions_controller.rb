# frozen_string_literal: true

module Api
  module V1
    class SessionsController < BaseController
      skip_before_action :authenticate_with_jwt!, only: %i[create]

      def create
        user = User.find_by(email: params[:email].to_s.strip.downcase)
        if user&.authenticate(params[:password])
          render json: { data: { token: JwtIssuer.encode(user), user: user.as_api_json } }, status: :created
        else
          render json: { errors: { base: [ "Invalid email or password" ] } }, status: :unauthorized
        end
      end

      def show
        render json: { data: current_user.as_api_json }
      end

      def destroy
        head :no_content
      end
    end
  end
end
