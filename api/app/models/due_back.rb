# Finds regular dogs that are overdue for a visit, measured against each dog's own rhythm.
#
# A dog's usual gap is the median number of days between its completed visits, once it has at least
# MIN_VISITS of them. It is due back when nothing is booked from today on and its last visit is more
# than DUE_AFTER_GAPS usual gaps ago.
class DueBack
  MIN_VISITS = 3
  DUE_AFTER_GAPS = 1.5

  # One dog's visit rhythm as of a given day.
  class Rhythm
    attr_reader :dog, :last_appointment, :usual_gap_days

    def initialize(dog, visits, booked_ahead:, today:)
      @dog = dog
      @booked_ahead = booked_ahead
      @today = today
      @last_appointment = visits.last

      # Two visits on the same day count once, so a gap is never zero.
      dates = visits.map { |visit| visit.start_time.to_date }.uniq
      @usual_gap_days = DueBack.median(dates.each_cons(2).map { |a, b| (b - a).to_i }) if dates.size >= MIN_VISITS
    end

    def regular? = !usual_gap_days.nil?
    def booked_ahead? = @booked_ahead
    def last_visit = last_appointment&.start_time&.to_date
    def days_since_last_visit = (@today - last_visit).to_i

    # Days since the next visit was expected (last visit + usual gap). Negative while not yet expected.
    def overdue_days = (days_since_last_visit - usual_gap_days).round

    def due?
      regular? && !booked_ahead? && days_since_last_visit > DUE_AFTER_GAPS * usual_gap_days
    end

    def as_json(*)
      {
        dog: dog.slice(:id, :name, :breed, :size),
        usual_gap_days: usual_gap_days,
        last_visit: last_visit,
        overdue_days: overdue_days,
        last_service: last_appointment.service.slice(:id, :name),
        last_groomer: last_appointment.groomer.slice(:id, :name)
      }
    end
  end

  def self.median(numbers)
    sorted = numbers.sort
    middle = sorted.size / 2
    return sorted[middle] if sorted.size.odd?

    sum = sorted[middle - 1] + sorted[middle]
    sum.even? ? sum / 2 : sum / 2.0
  end

  def initialize(dogs: Dog.all, today: Date.current)
    @dogs = dogs
    @today = today
  end

  # Every dog's rhythm, keyed by dog id.
  def rhythms
    @rhythms ||= begin
      dogs = @dogs.includes(:client).to_a
      tomorrow = @today.tomorrow.in_time_zone

      visits = Appointment.where(dog: dogs, status: "completed", start_time: ...tomorrow)
        .includes(:service, :groomer).order(:start_time).group_by(&:dog_id)

      # A past appointment that is still "booked" was never settled: it is neither a visit nor a booking ahead.
      booked_ahead = Appointment.where(dog: dogs, status: "booked", start_time: @today.in_time_zone..)
        .distinct.pluck(:dog_id).to_set

      dogs.to_h do |dog|
        [ dog.id, Rhythm.new(dog, visits.fetch(dog.id, []), booked_ahead: booked_ahead.include?(dog.id), today: @today) ]
      end
    end
  end

  # Dogs that are due back, most overdue first.
  def due
    rhythms.values.select(&:due?).sort_by { |rhythm| [ -rhythm.overdue_days, rhythm.dog.name ] }
  end

  # Due dogs grouped by client, so one call covers a household. The household with the most overdue dog comes first.
  def households
    due.group_by { |rhythm| rhythm.dog.client }
  end
end
