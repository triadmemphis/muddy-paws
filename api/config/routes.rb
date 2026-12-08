Rails.application.routes.draw do
  scope :api do
    resources :clients
    resources :dogs
    resources :groomers
    resources :services
    resources :appointments
  end

  get "up" => "rails/health#show", as: :rails_health_check
end
