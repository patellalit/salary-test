# frozen_string_literal: true

module Api
  module V1
    class SessionsController < BaseController
      skip_before_action :authenticate_with_jwt!, only: %i[create refresh]

      def create
        user = User.find_by(email: params[:email].to_s.strip.downcase)
        if user&.authenticate(params[:password])
          access = JwtIssuer.encode_access(user)
          refresh = JwtIssuer.encode_refresh(user)
          render json: {
            data: {
              access_token: access,
              refresh_token: refresh,
              expires_in: JwtIssuer.access_ttl_seconds,
              token_type: "Bearer",
              user: user.as_api_json
            }
          }, status: :created
        else
          render json: { errors: { base: [ "Invalid email or password" ] } }, status: :unauthorized
        end
      end

      def refresh
        rt = params[:refresh_token].to_s.strip.presence
        payload = JwtIssuer.decode(rt, expected_typ: JwtIssuer::TYP_REFRESH)
        unless payload
          render json: { errors: { base: [ "Invalid or expired refresh token" ] } }, status: :unauthorized
          return
        end

        user = User.find_by(id: payload["uid"])
        unless user
          render json: { errors: { base: [ "Invalid or expired refresh token" ] } }, status: :unauthorized
          return
        end

        render json: {
          data: {
            access_token: JwtIssuer.encode_access(user),
            refresh_token: JwtIssuer.encode_refresh(user),
            expires_in: JwtIssuer.access_ttl_seconds,
            token_type: "Bearer"
          }
        }, status: :ok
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
