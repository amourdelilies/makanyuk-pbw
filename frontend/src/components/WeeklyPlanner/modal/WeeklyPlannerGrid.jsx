import PlannerCell from './PlannerCell';

const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
const MEALS = ['Sarapan', 'Makan Siang', 'Makan Malam'];

export default function WeeklyPlannerGrid({ plannerData, onCellClick, onRemoveCell }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-gray-100 shadow-sm bg-white">
      <table className="w-full min-w-[980px] border-collapse">
        <thead>
          <tr className="bg-green-700 text-white text-xs sm:text-sm">
            <th className="p-4 text-left font-extrabold w-32">Waktu Makan</th>
            {DAYS.map((day) => (
              <th key={day} className="p-4 text-center font-extrabold">
                {day}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {MEALS.map((meal) => (
            <tr key={meal} className="border-t border-gray-100">
              <td className="font-bold text-xs sm:text-sm text-gray-700 bg-gray-50/80 p-4 align-middle">
                {meal}
              </td>

              {DAYS.map((day) => {
                const recipe = plannerData?.[day]?.[meal];
                return (
                  <td
                    key={`${day}-${meal}`}
                    className="border-l border-gray-100 p-2.5 h-68 align-top w-36"
                  >
                    <div
                      onClick={() => onCellClick(day, meal)}
                      className="w-full h-64 cursor-pointer"
                    >
                      <PlannerCell
                        id={recipe?.id}
                        title={recipe?.title}
                        image={recipe?.image}
                        ingredients={recipe?.ingredients}
                        onRemove={() => onRemoveCell?.(day, meal)}
                      />
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
