import React, { useEffect, useState } from "react";
import { Calendar as CalendarIcon, Plus, Check, X } from "lucide-react";
import { Card, CardBody, CardHeader } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { meetingAPI } from "../../services/api";
import toast from "react-hot-toast";

interface MeetingItem {
  _id: string;
  title: string;
  description: string;
  participants: Array<{ name?: string; _id?: string } | string>;
  organizer: { name: string } | string;
  startTime: string;
  endTime: string;
  status: "pending" | "accepted" | "rejected";
  roomId: string;
}

export const MeetingsPage: React.FC = () => {
  const [meetings, setMeetings] = useState<MeetingItem[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [participants, setParticipants] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const loadMeetings = async () => {
    try {
      const response = await meetingAPI.getMeetings();
      setMeetings(response.data);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Unable to load meetings");
    }
  };

  useEffect(() => {
    loadMeetings();
  }, []);

  const handleCreateMeeting = async (e: React.FormEvent) => {
    e.preventDefault();

    const selectedParticipants = participants
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    if (!title || !startTime || !endTime || selectedParticipants.length === 0) {
      toast.error(
        "Please fill in all required fields and add at least one participant",
      );
      return;
    }

    setIsCreating(true);
    try {
      const response = await meetingAPI.createMeeting({
        title,
        description,
        participants: selectedParticipants,
        startTime,
        endTime,
      });
      setMeetings([response.data, ...meetings]);
      setTitle("");
      setDescription("");
      setParticipants("");
      setStartTime("");
      setEndTime("");
      toast.success("Meeting scheduled successfully");
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to schedule meeting",
      );
    } finally {
      setIsCreating(false);
    }
  };

  const handleUpdateStatus = async (
    meetingId: string,
    status: "accepted" | "rejected",
  ) => {
    try {
      const response = await meetingAPI.updateMeeting(meetingId, { status });
      setMeetings((current) =>
        current.map((meeting) =>
          meeting._id === meetingId ? response.data : meeting,
        ),
      );
      toast.success(`Meeting ${status}`);
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Unable to update meeting status",
      );
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Meetings</h1>
          <p className="text-gray-600">
            Schedule and manage investor calls, pitch reviews, and virtual
            meetings.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[420px_minmax(0,1fr)]">
        <Card>
          <CardHeader className="flex items-center gap-2">
            <CalendarIcon size={20} className="text-primary-600" />
            <h2 className="text-lg font-medium text-gray-900">
              Schedule a meeting
            </h2>
          </CardHeader>
          <CardBody className="space-y-4">
            <form onSubmit={handleCreateMeeting} className="space-y-4">
              <Input
                label="Meeting title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                fullWidth
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  className="w-full rounded-md border border-gray-300 p-3 text-sm focus:border-primary-500 focus:ring-primary-500"
                  placeholder="Share the agenda or objectives"
                />
              </div>
              <Input
                label="Participant IDs"
                value={participants}
                onChange={(e) => setParticipants(e.target.value)}
                helperText="Enter comma-separated user IDs for attendees"
                fullWidth
                required
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Start time"
                  type="datetime-local"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  required
                  fullWidth
                />
                <Input
                  label="End time"
                  type="datetime-local"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  required
                  fullWidth
                />
              </div>
              <Button
                type="submit"
                leftIcon={<Plus size={18} />}
                isLoading={isCreating}
                fullWidth
              >
                Create meeting
              </Button>
            </form>
          </CardBody>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <h2 className="text-lg font-medium text-gray-900">
                Upcoming meetings
              </h2>
            </CardHeader>
            <CardBody className="space-y-4">
              {meetings.length === 0 ? (
                <div className="text-sm text-gray-500">
                  No meetings scheduled yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {meetings.map((meeting) => (
                    <div
                      key={meeting._id}
                      className="rounded-2xl border border-gray-200 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-base font-semibold text-gray-900">
                            {meeting.title}
                          </h3>
                          <p className="text-sm text-gray-500 mt-1">
                            {meeting.description || "No description provided"}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${meeting.status === "accepted" ? "bg-success-100 text-success-800" : meeting.status === "rejected" ? "bg-error-100 text-error-800" : "bg-primary-100 text-primary-800"}`}
                        >
                          {meeting.status}
                        </span>
                      </div>
                      <div className="mt-4 grid gap-2 sm:grid-cols-2 text-sm text-gray-600">
                        <div>
                          <span className="font-semibold text-gray-900">
                            Start
                          </span>
                          <p>{new Date(meeting.startTime).toLocaleString()}</p>
                        </div>
                        <div>
                          <span className="font-semibold text-gray-900">
                            End
                          </span>
                          <p>{new Date(meeting.endTime).toLocaleString()}</p>
                        </div>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2 items-center">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            handleUpdateStatus(meeting._id, "accepted")
                          }
                        >
                          <Check size={16} /> Accept
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            handleUpdateStatus(meeting._id, "rejected")
                          }
                        >
                          <X size={16} /> Decline
                        </Button>
                        <span className="text-sm text-gray-500">
                          Room: {meeting.roomId}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
};
