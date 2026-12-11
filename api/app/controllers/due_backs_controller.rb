class DueBacksController < ApplicationController
  # GET /due_backs
  def index
    households = DueBack.new.households.map do |client, rhythms|
      { client: client.slice(:id, :name, :phone), dogs: rhythms }
    end

    render json: { households: households }
  end
end
