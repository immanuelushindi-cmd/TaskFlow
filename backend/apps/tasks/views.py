from rest_framework import generics, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from .models import Workspace, Project, Column, Task, Comment
from .serializers import WorkspaceSerializer, ProjectSerializer, ColumnSerializer, TaskSerializer, CommentSerializer

class WorkspaceListCreate(generics.ListCreateAPIView):
    serializer_class = WorkspaceSerializer
    permission_classes = [permissions.IsAuthenticated]
    def get_queryset(self): return Workspace.objects.filter(owner=self.request.user)
    def perform_create(self, s): s.save(owner=self.request.user)

class ProjectListCreate(generics.ListCreateAPIView):
    serializer_class = ProjectSerializer
    permission_classes = [permissions.IsAuthenticated]
    def get_queryset(self): return Project.objects.filter(workspace__owner=self.request.user)

class ProjectDetail(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ProjectSerializer
    permission_classes = [permissions.IsAuthenticated]
    def get_queryset(self): return Project.objects.filter(workspace__owner=self.request.user)

class ColumnListCreate(generics.ListCreateAPIView):
    serializer_class = ColumnSerializer
    permission_classes = [permissions.IsAuthenticated]
    def get_queryset(self): return Column.objects.filter(project_id=self.kwargs['project_id'])

class TaskListCreate(generics.ListCreateAPIView):
    serializer_class = TaskSerializer
    permission_classes = [permissions.IsAuthenticated]
    def get_queryset(self): return Task.objects.filter(column_id=self.kwargs['column_id'])

class TaskDetail(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = TaskSerializer
    permission_classes = [permissions.IsAuthenticated]
    queryset = Task.objects.all()

class CommentListCreate(generics.ListCreateAPIView):
    serializer_class = CommentSerializer
    permission_classes = [permissions.IsAuthenticated]
    def get_queryset(self): return Comment.objects.filter(task_id=self.kwargs['task_id'])
    def perform_create(self, s): s.save(author=self.request.user, task_id=self.kwargs['task_id'])

class DashboardView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    def get(self, request):
        workspaces = Workspace.objects.filter(owner=request.user).count()
        projects = Project.objects.filter(workspace__owner=request.user)
        tasks = Task.objects.filter(column__project__workspace__owner=request.user)
        return Response({
            'workspaces': workspaces,
            'projects': projects.count(),
            'active_projects': projects.filter(status='active').count(),
            'total_tasks': tasks.count(),
            'completed_tasks': tasks.filter(completed=True).count(),
            'overdue_tasks': tasks.filter(completed=False, due_date__lt=__import__('django.utils.timezone',fromlist=['timezone']).timezone.now().date()).count(),
        })
