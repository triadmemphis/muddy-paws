class GroomersController < ApplicationController
  before_action :set_groomer, only: %i[ show update destroy availability ]

  # GET /groomers
  def index
    @groomers = Groomer.all

    render json: @groomers
  end

  # GET /groomers/1
  def show
    render json: @groomer
  end

  # GET /groomers/1/availability?date=2026-03-14&service_id=2
  def availability
    service = Service.find(params.expect(:service_id))
    render json: @groomer.open_slots(Date.parse(params.expect(:date)), service.duration_minutes)
  end

  # POST /groomers
  def create
    @groomer = Groomer.new(groomer_params)

    if @groomer.save
      render json: @groomer, status: :created, location: @groomer
    else
      render json: @groomer.errors, status: :unprocessable_content
    end
  end

  # PATCH/PUT /groomers/1
  def update
    if @groomer.update(groomer_params)
      render json: @groomer
    else
      render json: @groomer.errors, status: :unprocessable_content
    end
  end

  # DELETE /groomers/1
  def destroy
    @groomer.destroy!
  end

  private
    # Use callbacks to share common setup or constraints between actions.
    def set_groomer
      @groomer = Groomer.find(params.expect(:id))
    end

    # Only allow a list of trusted parameters through.
    def groomer_params
      params.expect(groomer: [ :name, :day_off ])
    end
end
