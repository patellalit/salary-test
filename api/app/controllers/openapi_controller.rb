# frozen_string_literal: true

class OpenapiController < ApplicationController
  def show
    path = Rails.root.join("docs/openapi.yaml")
    unless path.file?
      head :not_found
      return
    end

    send_file path,
              type: "application/vnd.oai.openapi; charset=utf-8",
              disposition: "inline",
              filename: "openapi.yaml"
  end
end
