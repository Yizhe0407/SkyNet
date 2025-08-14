interface WeatherElement {
    ElementName: string;
    Time: Array<{
        StartTime?: string;
        EndTime?: string;
        DataTime?: string;
        ElementValue: Array<{
            Temperature?: string;
            DewPoint?: string;
            RelativeHumidity?: string;
            ApparentTemperature?: string;
            ComfortIndex?: string;
            ComfortIndexDescription?: string;
            WindSpeed?: string;
            BeaufortScale?: string;
            WindDirection?: string;
            ProbabilityOfPrecipitation?: string;
            Weather?: string;
            WeatherCode?: string;
            WeatherDescription?: string;
        }>;
    }>
}

export interface DailyForecast {
    date: string;
    maxTemp: number;
    minTemp: number;
    weather: string;
    weatherCode: string;
    description: string;
    hourly: {
        time: string;
        temp: number;
        humidity: number;
        apparentTemp: number;
    }[];
    precipitations: {
        startTime: string;
        endTime: string;
        probability: number;
    }[];
}

interface TemperaturePoint {
    time: string;
    value: number;
}

interface HumidityPoint {
    time: string;
    value: number;
}

interface ApparentTempPoint {
    time: string;
    value: number;
}

interface PrecipitationPoint {
    startTime: string;
    endTime: string;
    probability: number;
}

interface WeatherPhenomenonPoint {
    startTime: string;
    weather: string;
    weatherCode: string;
}

interface DescriptionPoint {
    startTime: string;
    description: string;
}

interface DailyAggregate {
    date: string;
    temperatures: TemperaturePoint[];
    humidities: HumidityPoint[];
    apparentTemps: ApparentTempPoint[];
    precipitations: PrecipitationPoint[];
    weatherPhenomenons: WeatherPhenomenonPoint[];
    descriptions: DescriptionPoint[];
}


export default function processWeatherData(data: WeatherElement[]): DailyForecast[] {
    const dailyAggregates: { [key: string]: DailyAggregate } = {};

    const getDate = (dateTimeStr: string | undefined) => dateTimeStr ? dateTimeStr.split('T')[0] : '';

    data.forEach(element => {
        element.Time.forEach(timePoint => {
            const date = getDate(timePoint.DataTime || timePoint.StartTime);
            if (!date) return;

            if (!dailyAggregates[date]) {
                dailyAggregates[date] = {
                    date: date,
                    temperatures: [],
                    humidities: [],
                    apparentTemps: [],
                    precipitations: [],
                    weatherPhenomenons: [],
                    descriptions: [],
                };
            }

            const values = timePoint.ElementValue[0];
            const aggregate = dailyAggregates[date];

            switch (element.ElementName) {
                case '溫度':
                    if (values.Temperature && timePoint.DataTime) aggregate.temperatures.push({ time: timePoint.DataTime, value: parseInt(values.Temperature) });
                    break;
                case '相對濕度':
                    if (values.RelativeHumidity && timePoint.DataTime) aggregate.humidities.push({ time: timePoint.DataTime, value: parseInt(values.RelativeHumidity) });
                    break;
                case '體感溫度':
                    if (values.ApparentTemperature && timePoint.DataTime) aggregate.apparentTemps.push({ time: timePoint.DataTime, value: parseInt(values.ApparentTemperature) });
                    break;
                case '3小時降雨機率':
                    if (values.ProbabilityOfPrecipitation && timePoint.StartTime && timePoint.EndTime) {
                        aggregate.precipitations.push({
                            startTime: timePoint.StartTime,
                            endTime: timePoint.EndTime,
                            probability: parseInt(values.ProbabilityOfPrecipitation),
                        });
                    }
                    break;
                case '天氣現象':
                    if (values.Weather && values.WeatherCode && timePoint.StartTime) {
                        aggregate.weatherPhenomenons.push({
                            startTime: timePoint.StartTime,
                            weather: values.Weather,
                            weatherCode: values.WeatherCode,
                        });
                    }
                    break;
                case '天氣預報綜合描述':
                    if (values.WeatherDescription && timePoint.StartTime) {
                        aggregate.descriptions.push({
                            startTime: timePoint.StartTime,
                            description: values.WeatherDescription,
                        });
                    }
                    break;
            }
        });
    });

    return Object.values(dailyAggregates).map((day): DailyForecast => {
        const hourly = day.temperatures.map((t: TemperaturePoint, index: number) => ({
            time: new Date(t.time).getHours() + ':00',
            temp: t.value,
            humidity: day.humidities[index]?.value,
            apparentTemp: day.apparentTemps[index]?.value,
        }));

        const dayTimePhenomenon = day.weatherPhenomenons.find((p: WeatherPhenomenonPoint) => new Date(p.startTime).getHours() >= 6 && new Date(p.startTime).getHours() < 18);
        const dayTimeDescription = day.descriptions.find((d: DescriptionPoint) => new Date(d.startTime).getHours() >= 6 && new Date(d.startTime).getHours() < 18);

        return {
            date: day.date,
            maxTemp: day.temperatures.length > 0 ? Math.max(...day.temperatures.map((t: TemperaturePoint) => t.value)) : 0,
            minTemp: day.temperatures.length > 0 ? Math.min(...day.temperatures.map((t: TemperaturePoint) => t.value)) : 0,
            weather: dayTimePhenomenon?.weather || day.weatherPhenomenons[0]?.weather || '',
            weatherCode: dayTimePhenomenon?.weatherCode || day.weatherPhenomenons[0]?.weatherCode || '',
            description: dayTimeDescription?.description || day.descriptions[0]?.description || '',
            hourly: hourly,
            precipitations: day.precipitations,
        };
    });
}
