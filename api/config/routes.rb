Rails.application.routes.draw do
  get "up" => "rails/health#show", as: :rails_health_check

  namespace :api do
    namespace :v1 do
      resources :employees, only: %i[index show create update destroy]
      get "stats/by_country/:country", to: "stats#by_country"
      get "stats/by_title", to: "stats#by_title"
    end
  end
end
