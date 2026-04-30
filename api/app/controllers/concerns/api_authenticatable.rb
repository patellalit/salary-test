# frozen_string_literal: true

module ApiAuthenticatable
  extend ActiveSupport::Concern

  included do
    before_action :authenticate_with_jwt!
  end

  private

  def authenticate_with_jwt!
    token = bearer_token
    payload = JwtIssuer.decode(token)
    @current_user = User.find_by(id: payload["uid"]) if payload
    return if @current_user

    render json: { errors: { base: [ "Unauthorized" ] } }, status: :unauthorized
  end

  def bearer_token
    h = request.headers["Authorization"].to_s
    h.delete_prefix("Bearer ").strip.presence
  end

  def current_user
    @current_user
  end

  def require_hr_admin!
    return if current_user&.hr_admin?

    render json: { errors: { base: [ "Forbidden" ] } }, status: :forbidden
  end
end
