# frozen_string_literal: true

require "jwt"

class JwtIssuer
  TYP_ACCESS = "access"
  TYP_REFRESH = "refresh"

  class << self
    # Access token (Authorization header). Short-lived in production by default.
    def encode_access(user)
      exp = access_ttl_seconds.seconds.from_now.to_i
      payload = {
        "uid" => user.id,
        "typ" => TYP_ACCESS,
        "role" => user.role,
        "exp" => exp
      }
      JWT.encode(payload, secret, "HS256")
    end

    # Refresh token — longer-lived; use only with POST /api/v1/session/refresh.
    def encode_refresh(user)
      exp = refresh_ttl_seconds.seconds.from_now.to_i
      payload = {
        "uid" => user.id,
        "typ" => TYP_REFRESH,
        "role" => user.role,
        "exp" => exp
      }
      JWT.encode(payload, secret, "HS256")
    end

    # Backward compatibility for callers/tests that expect one token (= access).
    alias encode encode_access

    def decode(token, expected_typ: TYP_ACCESS)
      return nil if token.blank?

      payload = JWT.decode(token, secret, true, { algorithm: "HS256" }).first
      return nil if payload.blank?

      actual = payload["typ"].presence || (expected_typ == TYP_ACCESS ? TYP_ACCESS : nil)
      return nil if actual.blank?
      return nil unless actual == expected_typ

      payload
    rescue JWT::DecodeError, JWT::ExpiredSignature
      nil
    end

    def access_ttl_seconds
      if ENV["JWT_ACCESS_TTL_SECONDS"].present?
        Integer(ENV.fetch("JWT_ACCESS_TTL_SECONDS"))
      else
        Rails.env.production? ? 900 : 86_400
      end
    end

    def refresh_ttl_seconds
      Integer(ENV.fetch("JWT_REFRESH_TTL_SECONDS", 604_800))
    end

    private

    def secret
      Rails.application.secret_key_base
    end
  end
end
